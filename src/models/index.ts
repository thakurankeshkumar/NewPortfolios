import mongoose, { Schema, model, models } from "mongoose";

const settingsSchema = new Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true
    },
    siteName: {
      type: String,
      default: "Ankesh"
    },
    maintenance: {
      enabled: {
        type: Boolean,
        default: false
      },
      message: {
        type: String,
        default: "Back soon."
      }
    },
    contact: {
      receivingEnabled: {
        type: Boolean,
        default: true
      }
    },
    sections: {
      resume: {
        type: Boolean,
        default: true
      },
      services: {
        type: Boolean,
        default: true
      },
      writing: {
        type: Boolean,
        default: true
      },
      content: {
        type: Boolean,
        default: true
      },
    },
    hero: {
      headline: String,
      intro: String,
      location: String,
      availability: String,
      status: String
    },
    secretCodeHash: {
      type: String
    },
    resumeDownloads: {
      type: Number,
      default: 0
    },
    seo: Schema.Types.Mixed,
    home: Schema.Types.Mixed,
    currently: Schema.Types.Mixed,
    socials: Schema.Types.Mixed,
    about: Schema.Types.Mixed,
    services: Schema.Types.Mixed,
    resume: Schema.Types.Mixed,
    content: Schema.Types.Mixed,
  },
  { timestamps: true }
);

const messageSchema = new Schema(
  {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["internship", "freelance", "hello"],
      required: true
    },
    body: {
      type: String,
      required: true
    },
    service: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["new", "in-progress", "done"],
      default: "new"
    },
    isRead: {
      type: Boolean,
      default: false
    },
    isStarred: {
      type: Boolean,
      default: false
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    },
    note: {
      type: String,
      default: ""
    },
    ipHash: String,
    userAgent: String,
  },
  { timestamps: true }
);
messageSchema.index({ createdAt: -1 });

const adminSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  passwordHash: {
    type: String,
    required: true
  }
}, { timestamps: true });

const mediaSchema = new Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true
    },
    url: {
      type: String,
      required: true
    },
    width: Number,
    height: Number,
    format: String,
    bytes: Number,
    hash: {
      type: String,
      index: true
    },
    alt: {
      type: String,
      default: ""
    },
    caption: {
      type: String,
      default: ""
    },
    folder: {
      type: String,
      default: "projects"
    },
    status: {
      type: String,
      enum: ["active", "trashed"],
      default: "active"
    },
    trashedAt: {
      type: Date,
      default: null
    },
    resourceType: {
      type: String,
      default: "image"
    },
  },
  { timestamps: true }
);

const ref = { type: Schema.Types.ObjectId, ref: "Media" };
const text = { type: String, default: "" };
const projectSchema = new Schema(
  {
    title: {
      type: String,
      required: true
    },
    slug: {
      type: String,
      required: true,
      unique: true
    },
    summary: text,
    type: {
      type: String,
      enum: ["full-stack", "frontend", "tool", "experiment"],
      default: "full-stack"
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear()
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    },
    featured: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    },
    liveUrl: text,
    githubUrl: text,
    role: text,
    timeline: text,
    stack: {
      type: [String],
      default: []
    },
    coverMedia: {
      ...ref,
      default: null
    },
    gallery: {
      type: [ref],
      default: []
    },
    problem: text,
    built: text,
    howItWorks: text,
    challenges: text,
    result: text,
  },
  { timestamps: true }
);

const postSchema = new Schema(
  {
    title: {
      type: String,
      required: true
    },
    slug: {
      type: String,
      required: true,
      unique: true
    },
    excerpt: text,
    bodyHtml: text,
    coverMedia: {
      ...ref,
      default: null
    },
    tags: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    },
    publishedAt: {
      type: Date,
      default: null
    },
    readingTime: {
      type: Number,
      default: 1
    },
  },
  { timestamps: true }
);

/* eslint-disable @typescript-eslint/no-explicit-any */
export const Settings = (models.Settings || model("Settings", settingsSchema)) as mongoose.Model<any>;
export const Message = (models.Message || model("Message", messageSchema)) as mongoose.Model<any>;
export const AdminUser = (models.AdminUser || model("AdminUser", adminSchema)) as mongoose.Model<any>;
export const Media = (models.Media || model("Media", mediaSchema)) as mongoose.Model<any>;
export const Project = (models.Project || model("Project", projectSchema)) as mongoose.Model<any>;
export const Post = (models.Post || model("Post", postSchema)) as mongoose.Model<any>;
