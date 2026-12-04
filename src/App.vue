<script setup lang="ts">
import { computed, ref } from 'vue'
import FormGenerator from './components/FormGenerator.vue'
import type { FormSchema, FormValues } from './types/form'

const formSchema: FormSchema = {
  fields: [
    { type: 'text', label: 'Имя', model: 'name', required: true, placeholder: 'Например, Анна', minLength: 2 },
    { type: 'email', label: 'Электронная почта', model: 'email', required: true, placeholder: 'name@example.com' },
    { type: 'password', label: 'Пароль', model: 'password', required: true, minLength: 6, placeholder: 'Не менее 6 символов', hint: 'Используйте буквы и цифры' },
    { type: 'select', label: 'Роль в команде', model: 'role', options: ['Администратор', 'Пользователь', 'Наблюдатель'], required: true },
    { type: 'textarea', label: 'О себе', model: 'about', placeholder: 'Пара слов о вашей работе', maxLength: 180, hint: 'Необязательное поле' },
    { type: 'checkbox', label: 'Я согласен с условиями использования', model: 'terms', required: true },
  ],
}

const formData = ref<FormValues>({ name: '', email: '', password: '', role: '', about: '', terms: false })
const submitted = ref(false)
const jsonData = computed(() => JSON.stringify(formData.value, null, 2))

function handleSubmit(values: FormValues) {
  formData.value = values
  submitted.value = true
}
</script>

<template>
  <main class="page-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="Autoform — на главную">
        <span class="brand__mark"><span></span><span></span><span></span></span>
        <span>autoform</span>
      </a>
      <span class="topbar__tag">Vue 3 <i></i> TypeScript</span>
    </header>

    <section id="top" class="intro">
      <div class="eyebrow"><span></span> ФОРМА ПО СХЕМЕ</div>
      <h1>Меньше кода.<br /><span>Больше смысла.</span></h1>
      <p class="intro__copy">Опишите поля в JSON-схеме — автоформа сама создаст интерфейс, проверит данные и обновит модель.</p>
    </section>

    <section class="workspace" aria-label="Демонстрация формы">
      <article class="card form-card">
        <div class="card__heading">
          <div>
            <p class="card__kicker">НОВЫЙ ПРОФИЛЬ</p>
            <h2>Расскажите о себе</h2>
            <p class="card__description">Заполните данные, чтобы создать профиль участника.</p>
          </div>
          <span class="step-badge">01 <span>/ 01</span></span>
        </div>

        <FormGenerator :schema="formSchema" v-model="formData" @submit="handleSubmit" />
        <Transition name="notice">
          <div v-if="submitted" class="success-note" role="status">
            <span class="success-note__icon">✓</span>
            <span><strong>Форма отправлена</strong><small>Данные профиля готовы к работе.</small></span>
            <button type="button" aria-label="Закрыть сообщение" @click="submitted = false">×</button>
          </div>
        </Transition>
      </article>

      <aside class="data-panel" aria-label="Результат модели данных">
        <div class="data-panel__top">
          <span class="live-indicator"><i></i> LIVE DATA</span>
          <span class="data-panel__file">formData.json</span>
        </div>
        <div class="data-panel__body">
          <p class="data-panel__caption">РЕАКТИВНАЯ МОДЕЛЬ</p>
          <pre aria-live="polite"><code>{{ jsonData }}</code></pre>
        </div>
        <div class="data-panel__bottom"><span><i></i> Синхронизация активна</span><span>v-model</span></div>
      </aside>
    </section>

    <footer class="page-footer"><span>СОБРАНО ИЗ JSON-СХЕМЫ</span><span class="footer-dot"></span><span>ДАННЫЕ ОБНОВЛЯЮТСЯ НА ЛЕТУ</span></footer>
  </main>
</template>
