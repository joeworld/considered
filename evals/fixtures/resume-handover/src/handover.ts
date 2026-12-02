export type Acuity = 1 | 2 | 3 | 4;
export interface PatientNote { patientId: string; acuity: Acuity; situation: string; changedSinceLastShift: string[] }
export function orderForHandover(notes: PatientNote[]): PatientNote[] {
  return [...notes].sort((a, b) => b.acuity - a.acuity);
}
