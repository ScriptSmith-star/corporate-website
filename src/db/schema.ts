import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";
export const now = () => new Date().toISOString();
const id = () => integer("id").primaryKey({ autoIncrement: true });
const ts = (n:string)=> text(n).notNull().$defaultFn(()=>new Date().toISOString());

export const users = sqliteTable("users", {
  id: id(), email: text("email").notNull().unique(), name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(), role: text("role").notNull().$type<"admin"|"editor">().default("editor"),
  active: integer("active",{mode:"boolean"}).notNull().default(true), mustChangePassword: integer("must_change_password",{mode:"boolean"}).notNull().default(false),
  createdAt: ts("created_at"), lastLoginAt: text("last_login_at"), failedLogins: integer("failed_logins").notNull().default(0), lockedUntil: text("locked_until"),
});
export const sessions = sqliteTable("sessions", {
  id: id(), userId: integer("user_id").notNull(), tokenHash: text("token_hash").notNull().unique(),
  createdAt: ts("created_at"), lastSeenAt: ts("last_seen_at"), expiresAt: text("expires_at").notNull(), ipHash: text("ip_hash"), userAgent: text("user_agent"),
});
export const settings = sqliteTable("settings", { key: text("key").primaryKey(), value: text("value",{mode:"json"}).notNull(), updatedAt: ts("updated_at") });
export const pages = sqliteTable("pages", {
  id:id(), key:text("key").notNull().unique(), slug:text("slug").notNull().unique(), title:text("title").notNull(), body:text("body").notNull().default(""),
  seo:text("seo",{mode:"json"}), status:text("status").notNull().default("published"), createdAt:ts("created_at"), updatedAt:ts("updated_at"),
});
export const services = sqliteTable("services", {
  id:id(), slug:text("slug").notNull().unique(), title:text("title").notNull(), summary:text("summary").notNull().default(""), icon:text("icon").default("compass"),
  body:text("body").notNull().default(""), outcomes:text("outcomes",{mode:"json"}).$type<string[]>().default([]), deliverables:text("deliverables",{mode:"json"}).$type<string[]>().default([]),
  steps:text("steps",{mode:"json"}).$type<any[]>().default([]), faq:text("faq",{mode:"json"}).$type<any[]>().default([]), audience:text("audience").default(""),
  order:integer("sort_order").notNull().default(0), status:text("status").notNull().default("published"), seo:text("seo",{mode:"json"}), createdAt:ts("created_at"), updatedAt:ts("updated_at"),
});
export const caseStudies = sqliteTable("case_studies", {
  id:id(), slug:text("slug").notNull().unique(), title:text("title").notNull(), clientName:text("client_name").notNull(), industry:text("industry").notNull().default(""), region:text("region").default(""),
  challenge:text("challenge").notNull().default(""), approach:text("approach").notNull().default(""), results:text("results").notNull().default(""),
  metrics:text("metrics",{mode:"json"}).$type<any[]>().default([]), duration:text("duration").default(""), coverMediaId:integer("cover_media_id"), quote:text("quote",{mode:"json"}), serviceIds:text("service_ids",{mode:"json"}).$type<number[]>().default([]),
  status:text("status").notNull().default("published"), publishedAt:text("published_at"), seo:text("seo",{mode:"json"}), createdAt:ts("created_at"), updatedAt:ts("updated_at"),
});
export const categories = sqliteTable("categories", { id:id(), slug:text("slug").notNull().unique(), name:text("name").notNull(), description:text("description").default("") });
export const teamMembers = sqliteTable("team_members", {
  id:id(), slug:text("slug").notNull().unique(), name:text("name").notNull(), role:text("role").notNull(), bio:text("bio").notNull().default(""),
  areas:text("areas",{mode:"json"}).$type<string[]>().default([]), avatarMediaId:integer("avatar_media_id"), linkedinUrl:text("linkedin_url"), leadership:integer("leadership",{mode:"boolean"}).notNull().default(false),
  order:integer("sort_order").notNull().default(0), status:text("status").notNull().default("published"), createdAt:ts("created_at"), updatedAt:ts("updated_at"),
});
export const posts = sqliteTable("posts", {
  id:id(), slug:text("slug").notNull().unique(), title:text("title").notNull(), excerpt:text("excerpt").notNull().default(""), body:text("body").notNull().default(""),
  coverMediaId:integer("cover_media_id"), authorId:integer("author_id"), categoryId:integer("category_id"), tags:text("tags",{mode:"json"}).$type<string[]>().default([]),
  readingMinutes:integer("reading_minutes").notNull().default(4), status:text("status").notNull().default("draft"), publishedAt:text("published_at"),
  seo:text("seo",{mode:"json"}), createdAt:ts("created_at"), updatedAt:ts("updated_at"),
});
export const testimonials = sqliteTable("testimonials", { id:id(), quote:text("quote").notNull(), author:text("author").notNull(), role:text("role").default(""), company:text("company").default(""), order:integer("sort_order").notNull().default(0), status:text("status").notNull().default("published"), createdAt:ts("created_at"), updatedAt:ts("updated_at") });
export const jobs = sqliteTable("jobs", { id:id(), slug:text("slug").notNull().unique(), title:text("title").notNull(), location:text("location").default(""), type:text("type").default("Full-time"), department:text("department").default(""), description:text("description").notNull().default(""), status:text("status").notNull().default("open"), createdAt:ts("created_at"), updatedAt:ts("updated_at") });
export const media = sqliteTable("media", { id:id(), filename:text("filename").notNull(), mime:text("mime").notNull(), width:integer("width"), height:integer("height"), bytes:integer("bytes").notNull().default(0), alt:text("alt").default(""), decorative:integer("decorative",{mode:"boolean"}).notNull().default(false), variants:text("variants",{mode:"json"}).$type<any>().default({}), uploadedBy:integer("uploaded_by"), createdAt:ts("created_at") });
export const messages = sqliteTable("messages", { id:id(), ref:text("ref").notNull().unique(), name:text("name").notNull(), email:text("email").notNull(), phone:text("phone"), company:text("company"), topic:text("topic").notNull().default("general"), jobSlug:text("job_slug"), message:text("message").notNull(), consent:integer("consent",{mode:"boolean"}).notNull().default(false), status:text("status").notNull().default("new"), notes:text("notes").default(""), assignedTo:integer("assigned_to"), ipHash:text("ip_hash"), userAgent:text("user_agent"), notify:text("notify",{mode:"json"}).$type<any>().default({}), createdAt:ts("created_at"), handledAt:text("handled_at") });
export const redirects = sqliteTable("redirects", { id:id(), fromPath:text("from_path").notNull().unique(), toPath:text("to_path").notNull(), code:integer("code").notNull().default(301), hits:integer("hits").notNull().default(0), active:integer("active",{mode:"boolean"}).notNull().default(true), createdAt:ts("created_at") });
export const revisions = sqliteTable("revisions", { id:id(), entityType:text("entity_type").notNull(), entityId:integer("entity_id").notNull(), snapshot:text("snapshot",{mode:"json"}).notNull(), userId:integer("user_id"), createdAt:ts("created_at") });
export const auditLog = sqliteTable("audit_log", { id:id(), ts:ts("ts"), userId:integer("user_id"), action:text("action").notNull(), entityType:text("entity_type"), entityId:integer("entity_id"), summary:text("summary").default(""), ipHash:text("ip_hash") });
