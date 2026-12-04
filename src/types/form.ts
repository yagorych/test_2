export type FieldType = 'text' | 'email' | 'password' | 'select' | 'checkbox' | 'number' | 'textarea'

export interface FormField {
  type: FieldType
  label: string
  model: string
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: string
  options?: string[]
  placeholder?: string
  hint?: string
  min?: number
  max?: number
}

export interface FormSchema {
  fields: FormField[]
}

export type FormValues = Record<string, string | number | boolean>
