// Positions offered on the "Join us" form. Stored in English so the admin
// list and the email read the same whatever language the applicant used.
// Shared by the form (components/join/JoinForm.tsx) and the API (app/api/join).

export const JOB_POSITIONS = ['Kitchen', 'Front of House', 'Bar', 'Cleaning', 'Admin'] as const;

export type JobPosition = (typeof JOB_POSITIONS)[number];

/** Keeps only known positions, without duplicates, in the standard order. */
export function cleanPositions(values: unknown[]): JobPosition[] {
  const given = new Set(values.filter((v): v is string => typeof v === 'string'));
  return JOB_POSITIONS.filter((p) => given.has(p));
}
