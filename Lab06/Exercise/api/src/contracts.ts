import * as z from 'zod/v4';

export const maxImageBytes = 5 * 1024 * 1024;
export const ImageMime = z.enum(['image/jpeg', 'image/png', 'image/webp']);
export const SignSchema = z.strictObject({
  mimeType: ImageMime,
  size: z.number().int().positive().max(maxImageBytes),
});
export const CreatePostSchema = z.strictObject({
  caption: z.string().trim().min(1).max(500),
  uploadId: z.uuid().optional(),
});
export type SignInput = z.infer<typeof SignSchema>;
