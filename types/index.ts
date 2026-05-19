export type UserRole = 'admin' | 'employee';

export interface AppUser {
  id: string;
  name: string;
  username: string;
  password_hash: string;
  role: UserRole;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  created_at: string;
  updated_at: string;
}

export interface Animal {
  id: string;
  client_id: string;
  name: string;
  species: string;
  breed: string;
  birth_date: string | null;
  weight: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
  client?: Client;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  type: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  animal_id: string;
  user_id: string | null;
  date: string;
  reason: string;
  diagnosis: string;
  treatment: string;
  notes: string;
  created_at: string;
  updated_at: string;
  animal?: Animal;
  user?: AppUser;
}

export type AppointmentStatus = 'pending' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  client_id: string;
  animal_id: string;
  service_id: string | null;
  user_id: string | null;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  client?: Client;
  animal?: Animal;
  service?: Service;
  user?: AppUser;
}

export type SaleStatus = 'open' | 'closed' | 'cancelled';

export interface Sale {
  id: string;
  client_id: string | null;
  user_id: string | null;
  date: string;
  total: number;
  status: SaleStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  client?: Client;
  user?: AppUser;
  items?: SaleItem[];
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string | null;
  service_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
  product?: Product;
  service?: Service;
}

export interface PublicAppointment {
  id: string;
  client_name: string;
  client_phone: string;
  client_email: string;
  animal_name: string;
  service_id: string | null;
  service_name: string;
  date: string;
  time: string;
  notes: string;
  status: AppointmentStatus;
  origin: string;
  created_at: string;
}

export interface AuthState {
  user: AppUser | null;
  isAuthenticated: boolean;
}
