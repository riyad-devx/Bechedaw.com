import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { jwt } from "better-auth/plugins"

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateRegistrationEmail,
  validateRegistrationName,
  validateRegistrationPassword,
} from "@/lib/register-validation"

const mongoUri = process.env.MONGODB_URI
if (!mongoUri) {
  throw new Error("MONGODB_URI environment variable is not set")
}

// Reuse a single MongoClient across hot reloads in development so Better Auth
// does not open a new Atlas topology on every module reload.
type AuthGlobal = typeof globalThis & {
  __bechedawAuthMongoClient?: MongoClient
}
const authGlobal = globalThis as AuthGlobal
const client =
  authGlobal.__bechedawAuthMongoClient ?? new MongoClient(mongoUri)
authGlobal.__bechedawAuthMongoClient = client
const db = client.db("Bechedaw")

const adminEmails = new Set(
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
)

export function validateProfileImageUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return "Please upload a profile photo before creating your account."
  }

  if (value.length > 512) {
    return "The profile photo URL is too long. Please upload the image again."
  }

  try {
    const url = new URL(value)
    const isImgBBHost =
      url.hostname === "i.ibb.co" || url.hostname.endsWith(".ibb.co")

    if (url.protocol !== "https:" || !isImgBBHost) {
      return "Please upload your profile photo through Bechedaw.com."
    }
  } catch {
    return "The profile photo URL is invalid. Please upload the image again."
  }

  return null
}

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

// The app can be opened through any of its production aliases or a local dev
// port. Better Auth validates the browser Origin header against this list on
// every sign-in/sign-up request, so every supported host must be present.
const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "").split(","),
      ...(process.env.TRUSTED_ORIGINS ?? "").split(","),
      "https://bechedaw-com-seven.vercel.app",
      "https://bechedaw-com-riyad20.vercel.app",
      "http://localhost:*",
      "http://127.0.0.1:*",
    ]
      .map((origin) => origin?.trim().replace(/\/+$/, ""))
      .filter((origin): origin is string => Boolean(origin))
  )
)

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
  },
  user: {
    modelName: "users",
    fields: {
      image: "profileImage",
    },
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: null,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      contactInfo: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      wishlist: {
        // Stored as an array. The MongoDB adapter stringifies `json` fields,
        // which would violate the users collection validator requiring an array.
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          // signupRole is read from the validated sign-up request only; it is
          // never a persisted user field. role/sellerStatus are derived here
          // on the server and cannot be supplied directly by the client.
          const requestBody = (context?.body ?? {}) as Record<string, unknown>
          const email =
            typeof user.email === "string" ? user.email.trim().toLowerCase() : ""
          const isTrustedAdmin = adminEmails.has(email)
          const requestedRole = isTrustedAdmin
            ? "admin"
            : requestBody.signupRole === "seller"
              ? "seller"
              : "user"

          return {
            data: {
              ...user,
              role: requestedRole,
              sellerStatus: requestedRole === "seller" ? "pending" : null,
              phone: user.phone ?? "",
              address: user.address ?? "",
              businessName: user.businessName ?? "",
              businessDescription: user.businessDescription ?? "",
              contactInfo: user.contactInfo ?? "",
              isBanned: user.isBanned ?? false,
              wishlist: user.wishlist ?? [],
            },
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/email") {
        // Promote an existing account to Admin when its email is configured in
        // the server-only ADMIN_EMAILS allowlist.
        const body = (ctx.body ?? {}) as Record<string, unknown>
        const email =
          typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
        if (email && adminEmails.has(email)) {
          const existing = await ctx.context.internalAdapter.findUserByEmail(
            email
          )
          const existingUser = existing?.user as
            | { id: string; role?: unknown }
            | undefined
          if (existingUser && existingUser.role !== "admin") {
            await ctx.context.internalAdapter.updateUser(existingUser.id, {
              role: "admin",
              sellerStatus: null,
            })
          }
        }
        return
      }

      if (ctx.path !== "/sign-up/email") {
        return
      }

      const body = (ctx.body ?? {}) as Record<string, unknown>

      const name = typeof body.name === "string" ? body.name : ""
      const nameError = validateRegistrationName(name)
      if (nameError) {
        throw new APIError("BAD_REQUEST", {
          message: nameError,
          code: "INVALID_NAME",
        })
      }

      const email = typeof body.email === "string" ? body.email : ""
      const emailError = validateRegistrationEmail(email)
      if (emailError) {
        throw new APIError("BAD_REQUEST", {
          message: emailError,
          code: "INVALID_EMAIL",
        })
      }

      const password = typeof body.password === "string" ? body.password : ""
      const passwordError = validateRegistrationPassword(password)
      if (passwordError) {
        throw new APIError("BAD_REQUEST", {
          message: passwordError,
          code: "INVALID_PASSWORD",
        })
      }

      if (
        body.signupRole !== undefined &&
        body.signupRole !== "user" &&
        body.signupRole !== "seller"
      ) {
        throw new APIError("BAD_REQUEST", {
          message: "Role must be either user or seller.",
          code: "INVALID_ROLE",
        })
      }

      const imageError = validateProfileImageUrl(body.image)
      if (imageError) {
        throw new APIError("BAD_REQUEST", {
          message: imageError,
          code: "INVALID_PROFILE_IMAGE",
        })
      }
    }),
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  plugins: [
    jwt({
      jwt: {
        audience: "bechedaw-server",
        expirationTime: "10m",
        definePayload: ({ user }) => ({
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
  ],
})
