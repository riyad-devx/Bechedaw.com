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

const client = new MongoClient(mongoUri)
const db = client.db("Bechedaw")

function validateProfileImageUrl(value: unknown): string | null {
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

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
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
        type: "json",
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
          const requestedRole =
            requestBody.signupRole === "seller" ? "seller" : "user"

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

      if (body.signupRole !== undefined && body.signupRole !== "user" && body.signupRole !== "seller") {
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
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    jwt({
      jwt: {
        audience: "bechedaw-server",
        definePayload: ({ user }) => ({
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
  ],
})
