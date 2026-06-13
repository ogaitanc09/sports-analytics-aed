# Sports Analytics Platform

Plataforma web profesional para el análisis estadístico de fútbol con estimaciones probabilísticas basadas en datos históricos.

> **Stack:** Django REST Framework + Angular 19 + PostgreSQL (Supabase)

---

## Tabla de Contenidos

- [Descripción](#descripción)
- [Arquitectura](#arquitectura)
- [Stack Tecnológico](#stack-tecnológico)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
  - [Backend](#backend)
  - [Frontend](#frontend)
- [Ejecución](#ejecución)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Autenticación y MFA](#autenticación-y-mfa)
- [Comandos Disponibles](#comandos-disponibles)
- [Variables de Entorno](#variables-de-entorno)
- [Roadmap](#roadmap)

---

## Descripción

Sports Analytics Platform es una herramienta de análisis deportivo que permite a los usuarios consultar:

- Estadísticas históricas de partidos de fútbol.
- Rendimiento detallado de equipos (local, visitante, general).
- Historial Head-to-Head (H2H) entre dos equipos.
- Rachas actuales y formas recientes.
- Promedios de goles anotados y recibidos.
- Probabilidades estimadas: Over 1.5, Over 2.5, Over 3.5, BTTS, 1X2.
- Datos comparativos entre múltiples equipos.

La plataforma no permite apuestas ni transacciones financieras. Es únicamente una herramienta de consulta y análisis.

**Fuente de datos principal:** [FlashscoreScraping](https://github.com/gustavofariaa/FlashscoreScraping)

Diseñada con una capa de abstracción de proveedores para permitir cambiar la fuente de datos (API-Football, Football-Data, SportMonks) sin modificar la lógica de negocio.

---

## Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Angular 19                       │
│                (TypeScript + Angular Material)               │
└─────────────────────┬───────────────────────────────────────┘
                      │  REST API (JWT Auth)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│               Backend Django REST Framework                  │
│                  (Python + DRF + SimpleJWT)                  │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │ Accounts │  │  Sports  │  │Analytics │  │  Scraper   │  │
│  │ (Auth,   │  │ (Teams,  │  │ (Probs,  │  │ (Provider  │  │
│  │  MFA)    │  │ Leagues, │  │  H2H,    │  │  Pattern)  │  │
│  │          │  │ Matches) │  │ Compare) │  │            │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │  PostgreSQL
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Supabase (PostgreSQL Gestionado)                │
└─────────────────────────────────────────────────────────────┘
```

### Principios de Diseño

- **Backend y Frontend completamente separados** — comunicación exclusivamente vía REST API.
- **Capa de abstracción de proveedores** — `SportsProvider` como interfaz; implementaciones intercambiables.
- **Autenticación multicapa** — JWT + MFA (TOTP, Email, Recovery Codes, Trusted Devices).
- **Auditoría completa** — cada evento de autenticación queda registrado.

---

## Stack Tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Backend | Python | 3.14 |
| Backend | Django | 6.0 |
| Backend | Django REST Framework | 3.17 |
| Backend | PostgreSQL (Supabase) | 16 |
| Backend | SimpleJWT | 5.5 |
| Backend | PyOTP | 2.9 |
| Backend | Gunicorn | Producción |
| Frontend | Angular | 19 |
| Frontend | Angular Material | 19 |
| Frontend | TypeScript | 5.x |
| Base de Datos | Supabase (PostgreSQL) | Serverless |
| Proxy | Nginx | Producción |

---

## Requisitos Previos

- **Python** 3.14 o superior.
- **Node.js** 22.22 o superior.
- **npm** 10.x o superior.
- **Angular CLI** (`npm install -g @angular/cli`).
- Cuenta en [Supabase](https://supabase.com) (gratuita).
- Git.

---

## Instalación

### Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/Analista_Deportivo.git
cd Analista_Deportivo
```

### Backend

```bash
cd backend

# Crear y activar entorno virtual
python3 -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate   # Windows

# Instalar dependencias
pip install --upgrade pip
pip install -r requirements/base.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar migraciones
python manage.py migrate

# Crear superusuario
python manage.py createsuperuser

# (Opcional) Clonar scraper Flashscore
git clone https://github.com/gustavofariaa/FlashscoreScraping.git
cd FlashscoreScraping
npm install
npx playwright install-deps chromium
cd ..
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# (Opcional) Instalar Angular CLI globalmente si no está
npm install -g @angular/cli
```

---

## Ejecución

### Backend (local)

```bash
cd backend
source .venv/bin/activate
python manage.py runserver
```

API disponible en: `http://localhost:8000/api/`

Admin: `http://localhost:8000/admin/`

Swagger: `http://localhost:8000/api/docs/`

### Frontend (local)

```bash
cd frontend
npm start
```

Frontend disponible en: `http://localhost:4200`

### Scraping (poblar base de datos)

```bash
cd backend
source .venv/bin/activate
python manage.py scrape_flashscore --country=brazil --league=serie-a-2023
```

---

## Estructura del Proyecto

```
sports-analytics-platform/
├── backend/                          # Django REST Framework
│   ├── apps/
│   │   ├── accounts/                 # Autenticación y MFA
│   │   │   ├── models.py            # User, MFAMethod, RecoveryCode, TrustedDevice
│   │   │   ├── views.py             # 14 endpoints de auth
│   │   │   ├── serializers.py
│   │   │   ├── authentication.py    # JWT + MFA aware
│   │   │   ├── utils.py            # TOTP, QR, encryption
│   │   │   └── throttles.py        # Rate limiting
│   │   ├── sports/                   # Modelos deportivos
│   │   │   ├── models.py           # League, Team, Match, MatchStatistic
│   │   │   ├── views.py            # ViewSets con filtros
│   │   │   └── serializers.py
│   │   ├── analytics/               # Cálculos probabilísticos
│   │   │   ├── services.py         # Form, averages, probs, H2H, compare
│   │   │   └── views.py
│   │   ├── scraper/                 # Proveedores de datos
│   │   │   ├── providers/
│   │   │   │   ├── base.py         # AbstractSportsProvider
│   │   │   │   ├── flashscore.py   # FlashscoreScraping adapter
│   │   │   │   ├── api_football.py # API-Football (futuro)
│   │   │   │   └── football_data.py# Football-Data (futuro)
│   │   │   └── commands/
│   │   │       └── scrape_flashscore.py  # Comando Django
│   │   └── audit/                   # Auditoría de accesos
│   │       ├── models.py           # AccessLog
│   │       └── middleware.py
│   ├── config/
│   │   └── settings/
│   │       ├── base.py             # Configuración común
│   │       ├── local.py            # Desarrollo (SQLite)
│   │       └── production.py       # Producción (PostgreSQL)
│   ├── requirements/
│   ├── manage.py
│   └── FlashscoreScraping/         # Scraper (git clone)
│
├── frontend/                        # Angular 19
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/               # Servicios, guards, interceptores
│   │   │   │   ├── services/       # Auth, Sports, Analytics, MFA
│   │   │   │   ├── guards/         # AuthGuard, MFAGuard
│   │   │   │   ├── interceptors/   # JWT + Error interceptors
│   │   │   │   └── models/         # Interfaces TypeScript
│   │   │   ├── modules/
│   │   │   │   ├── auth/           # Login, Register, MFA
│   │   │   │   ├── dashboard/      # Panel principal
│   │   │   │   ├── teams/          # Equipos y detalle
│   │   │   │   ├── matches/        # Partidos y detalle
│   │   │   │   ├── leagues/        # Ligas
│   │   │   │   ├── h2h/            # Head-to-Head
│   │   │   │   └── analytics/      # Analíticas
│   │   │   └── shared/             # Componentes reutilizables
│   │   └── environments/           # Config por entorno
│   ├── angular.json
│   └── package.json
│
├── SPORT-ANALYSIS-GUIDE.md          # Guía detallada del proyecto
├── README.md                        # Este archivo
└── .gitignore
```

---

## API Endpoints

### Autenticación (`/api/auth/`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/register/` | Crear cuenta |
| POST | `/login/` | Iniciar sesión (paso 1) |
| POST | `/mfa/verify/` | Verificar código MFA |
| POST | `/mfa/send-code/` | Enviar código por email |
| GET | `/mfa/setup/totp/` | Obtener QR para Google Authenticator |
| POST | `/mfa/setup/totp/confirm/` | Confirmar TOTP |
| POST | `/mfa/setup/email/` | Activar MFA por email |
| GET | `/mfa/recovery-codes/` | Obtener códigos de respaldo |
| POST | `/mfa/recovery/use/` | Usar código de recuperación |
| POST | `/trust-device/` | Confiar dispositivo por 30 días |
| POST | `/refresh/` | Renovar token |
| POST | `/logout/` | Cerrar sesión |
| GET | `/me/` | Perfil del usuario |

### Deportes (`/api/`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/leagues/` | Listar ligas |
| GET | `/leagues/{id}/` | Detalle de liga |
| GET | `/leagues/{id}/matches/` | Partidos por liga |
| GET | `/teams/` | Buscar equipos |
| GET | `/teams/{id}/` | Detalle de equipo |
| GET | `/teams/{id}/matches/` | Partidos por equipo |
| GET | `/matches/` | Listar partidos |
| GET | `/matches/{id}/` | Detalle del partido |

### Analíticas (`/api/analytics/`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/teams/{id}/form/` | Rachas recientes |
| GET | `/teams/{id}/averages/` | Promedios de goles |
| GET | `/matches/{id}/probabilities/` | Over/Under/BTTS |
| GET | `/h2h/stats/` | Estadísticas H2H |
| GET | `/compare/` | Comparativa de equipos |

---

## Autenticación y MFA

El sistema implementa autenticación multicapa (MFA) con cuatro métodos:

1. **TOTP (Google Authenticator):** Códigos de 6 dígitos que cambian cada 30 segundos. Basado en RFC 6238.
2. **Email:** Código de verificación enviado al correo electrónico.
3. **Recovery Codes:** 10 códigos de un solo uso generados al activar MFA.
4. **Trusted Devices:** Dispositivos marcados como confiables por 30 días (omite MFA).

**Flujo de login con MFA:**
1. `POST /api/auth/login/` → Obtiene `session_token` + métodos disponibles.
2. `POST /api/auth/mfa/verify/` → Verifica código y devuelve JWT.

---

## Comandos Disponibles

### Backend

```bash
python manage.py runserver              # Iniciar servidor de desarrollo
python manage.py migrate                # Ejecutar migraciones
python manage.py makemigrations         # Crear migraciones
python manage.py createsuperuser        # Crear administrador
python manage.py scrape_flashscore      # Scrapear datos de Flashscore
  --country=brazil                      #   País (slug)
  --league=serie-a-2023                #   Liga (slug)
python manage.py test                   # Ejecutar tests
python manage.py shell                  # Shell interactivo de Django
```

### Frontend

```bash
npm start           # ng serve - servidor de desarrollo
npm run build       # ng build - construir para producción
npm run test        # ng test - ejecutar tests
npm run lint        # ng lint - verificar código
```

---

## Variables de Entorno

### Backend (`backend/.env`)

```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

DATABASE_URL=postgresql://postgres:password@db.project.supabase.co:5432/postgres

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
EMAIL_USE_TLS=True

ENCRYPTION_KEY=base64-64-char-key-for-fernet

FRONTEND_URL=http://localhost:4200
```

### Frontend (`frontend/src/environments/environment.ts`)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',
};
```

---

## Seguridad

- **JWT** con access tokens (15 min) y refresh tokens (7 días) con rotación.
- **Rate limiting** configurado por endpoint (login, MFA, API general).
- **Bloqueo temporal** tras 5 intentos fallidos de login.
- **Contraseñas** con validación de fortaleza (mínimo 8 caracteres).
- **HTTPS** obligatorio en producción.
- **CORS** restringido al origen del frontend.
- **Encripción** de secretos TOTP con Fernet (AES-128-CBC + HMAC).
- **Auditoría** de todos los eventos de autenticación.

---

## Roadmap

### Fase 1 — Fundación ✅
- [x] Proyecto Django con estructura modular.
- [x] Proyecto Angular con Angular Material.
- [x] Modelos de datos completos.
- [x] Migraciones y base de datos.
- [x] Autenticación JWT.

### Fase 2 — Datos Deportivos
- [ ] Integración con FlashscoreScraping.
- [ ] Endpoints de equipos, ligas, partidos.
- [ ] Vistas deportivas en frontend.

### Fase 3 — MFA Completo
- [ ] TOTP, Email, Recovery Codes, Trusted Devices.
- [ ] Interfaz de configuración MFA.

### Fase 4 — Analíticas
- [ ] Cálculos probabilísticos.
- [ ] Head-to-Head, comparativas.
- [ ] Visualización con gráficos.

### Fase 5 — Producción
- [ ] HTTPS con Let's Encrypt.
- [ ] Despliegue con Nginx + Gunicorn.
- [ ] CI/CD.

---

## Licencia

Este proyecto es de uso educativo y académico. No está destinado a actividades de apuestas.

---

## Créditos

- [FlashscoreScraping](https://github.com/gustavofariaa/FlashscoreScraping) — Proveedor de datos inicial.
- [Supabase](https://supabase.com) — Base de datos PostgreSQL gestionada.
