import { z } from "zod";

// Every history graphic says where its content comes from.
//
// - "verified":     checked against a named source (book, archive, Commons
//                   file with licence). `source` names it.
// - "illustrative": decorative or symbolic, not evidence. Shown with the
//                   label "प्रतीकात्मक".
// - "placeholder":  a slot waiting for an approved image / map / date. Shown
//                   with a visible "प्लेसहोल्डर" label so it can never be
//                   published by mistake as if it were real.
export const contentKindSchema = z.enum([
  "verified",
  "illustrative",
  "placeholder",
]);

export const provenanceSchema = z.object({
  kind: contentKindSchema,
  source: z.string().min(1),
});

export type ContentKind = z.infer<typeof contentKindSchema>;
export type Provenance = z.infer<typeof provenanceSchema>;

export const KIND_LABEL: Record<ContentKind, string> = {
  verified: "स्रोत",
  illustrative: "प्रतीकात्मक",
  placeholder: "प्लेसहोल्डर",
};
