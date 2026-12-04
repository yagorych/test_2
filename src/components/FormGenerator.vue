<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { FormField, FormSchema, FormValues } from '../types/form'

const props = defineProps<{
  schema: FormSchema
  modelValue: FormValues
}>()

const emit = defineEmits<{
  'update:modelValue': [value: FormValues]
  submit: [value: FormValues]
}>()

const values = reactive<FormValues>({ ...props.modelValue })
const errors = reactive<Record<string, string>>({})
const touched = reactive<Record<string, boolean>>({})

watch(
  () => props.modelValue,
  (next) => {
    for (const key of Object.keys(values)) delete values[key]
    Object.assign(values, next)
  },
  { deep: true },
)

watch(values, (next) => emit('update:modelValue', { ...next }), { deep: true })

const fieldCount = computed(() => props.schema.fields.length)

function validateField(field: FormField): string {
  const value = values[field.model]
  const empty = value === undefined || value === null || value === '' || value === false

  if (field.required && empty) return 'Это поле обязательно'
  if (empty) return ''

  const text = String(value)
  if (field.minLength && text.length < field.minLength) {
    return `Минимум ${field.minLength} символов`
  }
  if (field.maxLength && text.length > field.maxLength) {
    return `Максимум ${field.maxLength} символов`
  }
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    return 'Введите корректный email'
  }
  if (field.pattern) {
    try {
      if (!new RegExp(field.pattern).test(text)) return 'Проверьте формат значения'
    } catch {
      return 'В схеме указано некорректное правило pattern'
    }
  }
  return ''
}

function validateVisible(field: FormField) {
  if (touched[field.model]) errors[field.model] = validateField(field)
}

function handleSubmit() {
  for (const field of props.schema.fields) {
    touched[field.model] = true
    errors[field.model] = validateField(field)
  }
  if (Object.values(errors).every((error) => !error)) emit('submit', { ...values })
}

function fieldId(field: FormField) {
  return `field-${field.model}`
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="handleSubmit">
    <div class="form__fields">
      <div v-for="field in schema.fields" :key="field.model" class="field" :class="{ 'field--checkbox': field.type === 'checkbox' }">
        <template v-if="field.type === 'checkbox'">
          <label class="check-row" :for="fieldId(field)">
            <input
              :id="fieldId(field)"
              v-model="values[field.model]"
              type="checkbox"
              :aria-invalid="Boolean(errors[field.model])"
              :aria-describedby="errors[field.model] ? `${fieldId(field)}-error` : undefined"
              @change="touched[field.model] = true; validateVisible(field)"
            />
            <span class="check-row__box" aria-hidden="true"><span></span></span>
            <span class="check-row__text">{{ field.label }}<span v-if="field.required" class="required-mark"> *</span></span>
          </label>
        </template>

        <template v-else>
          <label class="field__label" :for="fieldId(field)">
            {{ field.label }}<span v-if="field.required" class="required-mark"> *</span>
          </label>
          <select
            v-if="field.type === 'select'"
            :id="fieldId(field)"
            v-model="values[field.model]"
            class="control"
            :aria-invalid="Boolean(errors[field.model])"
            :aria-describedby="[field.hint ? `${fieldId(field)}-hint` : '', errors[field.model] ? `${fieldId(field)}-error` : ''].filter(Boolean).join(' ') || undefined"
            @blur="touched[field.model] = true; validateVisible(field)"
            @change="validateVisible(field)"
          >
            <option value="" disabled>Выберите вариант</option>
            <option v-for="option in field.options ?? []" :key="option" :value="option">{{ option }}</option>
          </select>
          <textarea
            v-else-if="field.type === 'textarea'"
            :id="fieldId(field)"
            v-model="values[field.model]"
            class="control control--textarea"
            :placeholder="field.placeholder"
            :maxlength="field.maxLength"
            :aria-invalid="Boolean(errors[field.model])"
            :aria-describedby="[field.hint ? `${fieldId(field)}-hint` : '', errors[field.model] ? `${fieldId(field)}-error` : ''].filter(Boolean).join(' ') || undefined"
            @input="validateVisible(field)"
            @blur="touched[field.model] = true; validateVisible(field)"
          ></textarea>
          <input
            v-else
            :id="fieldId(field)"
            v-model="values[field.model]"
            class="control"
            :type="field.type"
            :placeholder="field.placeholder"
            :minlength="field.minLength"
            :maxlength="field.maxLength"
            :min="field.type === 'number' ? field.min : undefined"
            :max="field.type === 'number' ? field.max : undefined"
            :aria-invalid="Boolean(errors[field.model])"
            :aria-describedby="[field.hint ? `${fieldId(field)}-hint` : '', errors[field.model] ? `${fieldId(field)}-error` : ''].filter(Boolean).join(' ') || undefined"
            @input="validateVisible(field)"
            @blur="touched[field.model] = true; validateVisible(field)"
          />
          <span v-if="field.hint" :id="`${fieldId(field)}-hint`" class="field__hint">{{ field.hint }}</span>
        </template>
        <span v-if="errors[field.model]" :id="`${fieldId(field)}-error`" class="field__error" role="alert">{{ errors[field.model] }}</span>
      </div>
    </div>

    <div class="form__footer">
      <span class="form__note"><span class="required-mark">*</span> обязательные поля</span>
      <button class="button" type="submit">
        Отправить форму
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" /></svg>
      </button>
    </div>
    <span class="sr-only" aria-live="polite">В форме {{ fieldCount }} полей</span>
  </form>
</template>
