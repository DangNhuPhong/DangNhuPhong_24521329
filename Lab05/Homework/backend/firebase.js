import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app'

export function initializeFirebase(projectId) {
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID is required')
  if (!getApps().length) initializeApp({ projectId, credential: applicationDefault() })
}
