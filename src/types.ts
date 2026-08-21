export interface ProjectFile {
  name: string;
  path: string;
  category: 'core' | 'config' | 'template' | 'static' | 'doc';
  content: string;
  description: string;
}

export interface ProjectData {
  id: string;
  name: string;
  repoName: string;
  tagline: string;
  renderType: string;
  port: number;
  files: ProjectFile[];
}

export interface ProductItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  created_at: string;
}

export interface UserAccount {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface ApiLog {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  status: number;
  durationMs: number;
  requestBody?: any;
  responseBody?: any;
}
