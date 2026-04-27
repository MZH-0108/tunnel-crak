export interface User {
  id: string
  username: string
  password: string
  email?: string
  phone?: string
  role: 'admin' | 'user'
  createTime: string
}

export interface Tunnel {
  id: string
  name: string
  location: string
  length: number
  status: 'good' | 'warning' | 'danger'
  healthScore: number
  lastInspectTime: string
}

export interface DiseaseWarning {
  id: string
  tunnelId: string
  tunnelName: string
  position: string
  type: string
  level: 'low' | 'medium' | 'high'
  description: string
  detectTime: string
  status: 'pending' | 'processing' | 'resolved'
  image?: string
}

export interface DiseaseRecord {
  id: string
  tunnelId: string
  tunnelName: string
  position: string
  type: string
  level: string
  description: string
  detectTime: string
  repairTime?: string
  repairMethod?: string
  image?: string
  status: 'unrepaired' | 'repairing' | 'repaired'
}

export interface ImageRecord {
  id: string
  tunnelId: string
  tunnelName: string
  position: string
  imageUrl: string
  uploadTime: string
  status: 'pending' | 'analyzing' | 'completed'
  aiResult?: AIAnalysisResult
}

export interface AIAnalysisResult {
  diseaseType: string
  confidence: number
  position: string
  width: number
  length: number
  area: number
  level: string
  suggestion: string
  segmentImage?: string
}
