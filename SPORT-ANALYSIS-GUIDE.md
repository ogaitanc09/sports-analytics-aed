# Sport Analysis Platform — Guía Completa de Desarrollo

> Proyecto: Análisis Estadístico de Fútbol con Probabilidades Deportivas
> Arquitectura: Angular (Frontend) + Django REST Framework (Backend) + Neon PostgreSQL (Base de Datos)
> Repositorios: `AED-Frontend` y `AED-Backend`

---

## Índice

1. [Stack Tecnológico](#1-stack-tecnológico)
2. [Estructura de Repositorios](#2-estructura-de-repositorios)
3. [Base de Datos — Modelo Completo](#3-base-de-datos--modelo-completo)
4. [Sistema de Autenticación — Flujo Completo](#4-sistema-de-autenticación--flujo-completo)
5. [API REST — Endpoints Completos](#5-api-rest--endpoints-completos)
6. [Seguridad](#6-seguridad)
7. [Integración FlashscoreScraping](#7-integración-flashscorescraping)
8. [Roadmap de Implementación](#8-roadmap-de-implementación)
9. [Convenciones de Desarrollo](#9-convenciones-de-desarrollo)
10. [Despliegue en Producción](#10-despliegue-en-producción)

---

## 1. Stack Tecnológico

| Capa | Tecnología | Versión | Propósito |
|------|-----------|---------|-----------|
| Backend | Python | 3.14.4 | Lógica de negocio, APIs |
| Backend | Django | 5.2+ | Framework web |
| Backend | Django REST Framework | 3.16+ | API REST |
| Backend | djangorestframework-simplejwt | última | JWT Auth |
| Backend | pyotp | última | TOTP (MFA) |
| Backend | qrcode + Pillow | última | Generar QR para MFA |
| Backend | psycopg2-binary | última | Conexión PostgreSQL |
| Backend | gunicorn | última | Servidor WSGI producción |
| Backend | python-decouple | última | Variables de entorno |
| Backend | cryptography | última | Encriptación de secrets |
| Backend | django-cors-headers | última | CORS |
| Backend | django-filter | última | Filtros en APIs |
| Backend | drf-spectacular | última | Documentación Swagger |
| Frontend | Angular | 19 | SPA |
| Frontend | Angular Material | 19 | UI Components |
| Frontend | TypeScript | 5.x | Lenguaje frontend |
| Frontend | Chart.js / ngx-charts | última | Gráficos estadísticos |
| Base de Datos | Neon (PostgreSQL) | 16+ | Producción y desarrollo |
| Proxy | Nginx | última | Reverse proxy + SSL |
| SSL | Let's Encrypt | — | HTTPS gratuito |

---

## 2. Estructura de Repositorios

### AED-Backend

```
AED-Backend/
├── .gitignore
├── .env
├── .env.example
├── README.md
├── requirements/
│   ├── base.txt
│   └── production.txt
├── manage.py
├── config/
│   ├── __init__.py
│   ├── urls.py
│   ├── wsgi.py
│   ├── asgi.py
│   └── settings/
│       ├── __init__.py
│       ├── base.py
│       ├── local.py
│       └── production.py
└── apps/
    ├── __init__.py
    ├── accounts/
    │   ├── __init__.py
    │   ├── admin.py
    │   ├── apps.py
    │   ├── models.py
    │   ├── serializers.py
    │   ├── views.py
    │   ├── urls.py
    │   ├── authentication.py
    │   ├── permissions.py
    │   ├── utils.py
    │   ├── throttles.py
    │   └── tests.py
    ├── sports/
    │   ├── __init__.py
    │   ├── admin.py
    │   ├── apps.py
    │   ├── models.py
    │   ├── serializers.py
    │   ├── views.py
    │   ├── urls.py
    │   └── tests.py
    ├── analytics/
    │   ├── __init__.py
    │   ├── admin.py
    │   ├── apps.py
    │   ├── models.py
    │   ├── services.py
    │   ├── serializers.py
    │   ├── views.py
    │   ├── urls.py
    │   └── tests.py
    ├── scraper/
    │   ├── __init__.py
    │   ├── admin.py
    │   ├── apps.py
    │   ├── management/
    │   │   ├── __init__.py
    │   │   └── commands/
    │   │       ├── __init__.py
    │   │       └── scrape_flashscore.py
    │   ├── providers/
    │   │   ├── __init__.py
    │   │   ├── base.py
    │   │   ├── flashscore.py
    │   │   ├── api_football.py
    │   │   └── football_data.py
    │   └── utils.py
    └── audit/
        ├── __init__.py
        ├── admin.py
        ├── apps.py
        ├── models.py
        ├── middleware.py
        └── tests.py
```

### AED-Frontend

```
AED-Frontend/
├── .gitignore
├── README.md
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
├── src/
│   ├── index.html
│   ├── main.ts
│   ├── styles.scss
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   └── app/
│       ├── app-routing.module.ts
│       ├── app.component.ts
│       ├── app.component.html
│       ├── app.component.scss
│       ├── app.module.ts
│       ├── core/
│       │   ├── services/
│       │   │   ├── auth.service.ts
│       │   │   ├── sports.service.ts
│       │   │   ├── analytics.service.ts
│       │   │   └── mfa.service.ts
│       │   ├── guards/
│       │   │   ├── auth.guard.ts
│       │   │   └── mfa.guard.ts
│       │   ├── interceptors/
│       │   │   ├── auth.interceptor.ts
│       │   │   └── error.interceptor.ts
│       │   └── models/
│       │       ├── user.model.ts
│       │       ├── match.model.ts
│       │       ├── team.model.ts
│       │       ├── league.model.ts
│       │       └── analytics.model.ts
│       ├── modules/
│       │   ├── auth/
│       │   │   ├── auth-routing.module.ts
│       │   │   ├── auth.module.ts
│       │   │   ├── login/
│       │   │   │   ├── login.component.ts
│       │   │   │   ├── login.component.html
│       │   │   │   └── login.component.scss
│       │   │   ├── register/
│       │   │   │   ├── register.component.ts
│       │   │   │   ├── register.component.html
│       │   │   │   └── register.component.scss
│       │   │   ├── mfa-verify/
│       │   │   │   ├── mfa-verify.component.ts
│       │   │   │   ├── mfa-verify.component.html
│       │   │   │   └── mfa-verify.component.scss
│       │   │   └── mfa-setup/
│       │   │       ├── mfa-setup.component.ts
│       │   │       ├── mfa-setup.component.html
│       │   │       └── mfa-setup.component.scss
│       │   ├── dashboard/
│       │   │   ├── dashboard-routing.module.ts
│       │   │   ├── dashboard.module.ts
│       │   │   ├── dashboard.component.ts
│       │   │   ├── dashboard.component.html
│       │   │   └── dashboard.component.scss
│       │   ├── teams/
│       │   │   ├── teams-routing.module.ts
│       │   │   ├── teams.module.ts
│       │   │   ├── team-list/
│       │   │   ├── team-detail/
│       │   │   └── team-form/
│       │   ├── matches/
│       │   │   ├── matches-routing.module.ts
│       │   │   ├── matches.module.ts
│       │   │   ├── match-list/
│       │   │   └── match-detail/
│       │   ├── leagues/
│       │   │   ├── leagues-routing.module.ts
│       │   │   ├── leagues.module.ts
│       │   │   ├── league-list/
│       │   │   └── league-detail/
│       │   ├── h2h/
│       │   │   ├── h2h-routing.module.ts
│       │   │   ├── h2h.module.ts
│       │   │   └── h2h.component.ts
│       │   └── analytics/
│       │       ├── analytics-routing.module.ts
│       │       ├── analytics.module.ts
│       │       └── probabilities/
│       └── shared/
│           ├── components/
│           │   ├── navbar/
│           │   ├── footer/
│           │   ├── loading-spinner/
│           │   ├── match-card/
│           │   └── stat-chart/
│           └── material.module.ts
```

---

## 3. Base de Datos — Modelo Completo

### 3.1 Diagrama Entidad-Relación

```
┌─────────────────────────────────────────────────────────────────┐
│                        users (auth_user)                        │
├─────────────────────────────────────────────────────────────────┤
│ id (UUID, PK)                                                   │
│ email (unique, index)                                           │
│ password_hash                                                   │
│ is_active                                                       │
│ is_mfa_enabled                                                   │
│ last_login                                                      │
│ created_at                                                      │
│ updated_at                                                      │
└────────┬────────────────────────────────────────────────────────┘
         │ 1
         │
    ┌────┼────────────────────────────────────────────────────┐
    │    │                                                    │
    │    │ 1                                                  │ 1
    ▼    ▼                                                    ▼
┌──────────────┐  ┌──────────────────┐  ┌──────────────────────────┐
│ mfa_methods  │  │ recovery_codes   │  │ trusted_devices           │
├──────────────┤  ├──────────────────┤  ├──────────────────────────┤
│ id (PK)      │  │ id (PK)          │  │ id (PK)                  │
│ user_id (FK) │  │ user_id (FK)     │  │ user_id (FK)             │
│ method_type  │  │ code_hash        │  │ token_hash               │
│ is_active    │  │ is_used          │  │ device_name              │
│ secret_key   │  │ used_at          │  │ ip_address               │
│ email        │  │ created_at       │  │ user_agent               │
│ created_at   │  │ expires_at       │  │ expires_at (30 días)     │
│ updated_at   │  └──────────────────┘  │ created_at               │
└──────────────┘                       │ last_used_at             │
                                       └──────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         leagues                                 │
├─────────────────────────────────────────────────────────────────┤
│ id (UUID, PK)                                                   │
│ external_id (index)                                             │
│ name                                                            │
│ country                                                         │
│ logo_url                                                        │
│ season                                                          │
│ created_at                                                      │
└────────────────────────┬────────────────────────────────────────┘
                         │ 1
                         │
                         │ N
┌────────────────────────▼────────────────────────────────────────┐
│                        matches                                   │
├──────────────────────────────────────────────────────────────────┤
│ id (UUID, PK)                                                   │
│ external_id (index, unique)                                     │
│ league_id (FK → leagues)                                        │
│ stage                                                           │
│ status                                                          │
│ date                                                            │
│ home_team_id (FK → teams)                                       │
│ away_team_id (FK → teams)                                       │
│ home_score                                                      │
│ away_score                                                      │
│ home_penalty                                                    │
│ away_penalty                                                    │
│ venue                                                           │
│ referee                                                         │
│ created_at                                                      │
└─────────┬──────────────────┬────────────────────────────────────┘
          │ 1                │ 1
          │                  │
     ┌────▼────┐        ┌────▼────┐
     │ home FK │        │ away FK │
     └─────────┘        └─────────┘
          │                    │
          │ N                  │ N
     ┌────▼────────────────────▼────────────────────────────────────┐
     │                        teams                                 │
     ├──────────────────────────────────────────────────────────────┤
     │ id (UUID, PK)                                               │
     │ external_id (index)                                         │
     │ name                                                        │
     │ short_name                                                  │
     │ logo_url                                                    │
     │ country                                                     │
     │ created_at                                                  │
     └──────────────────────────────────────────────────────────────┘
          ▲                    ▲
          │                    │
          │ N                  │ N
     ┌────┴────────────────────┴────────────────────────────────────┐
     │                    match_statistics                           │
     ├──────────────────────────────────────────────────────────────┤
     │ id (PK)                                                      │
     │ match_id (FK → matches)                                      │
     │ category (ej: "Ball Possession")                             │
     │ home_value                                                   │
     │ away_value                                                   │
     │ period (FULL / FIRST_HALF / SECOND_HALF)                     │
     └──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                        access_logs                               │
├──────────────────────────────────────────────────────────────────┤
│ id (PK)                                                          │
│ user_id (FK → users)                                            │
│ action (LOGIN | MFA_CHALLENGE | LOGOUT | FAILED_LOGIN)          │
│ ip_address                                                       │
│ user_agent                                                       │
│ mfa_method (EMAIL | TOTP | RECOVERY | NONE)                      │
│ was_successful                                                   │
│ failure_reason                                                   │
│ created_at                                                       │
└──────────────────────────────────────────────────────────────────┘
```

### 3.2 Explicación de cada tabla

**users**: Modelo de usuario personalizado (AbstractBaseUser). Usamos email como identificador único en lugar de username. Campo `is_mfa_enabled` para saber si debe pasar por MFA al hacer login.

**mfa_methods**: Almacena los métodos MFA configurados por usuario. Cada usuario puede tener múltiples métodos (email + TOTP). El campo `secret_key` guarda la clave secreta TOTP encriptada con Fernet. El campo `email` es para MFA por correo (podría ser diferente al email principal).

**recovery_codes**: 10 códigos de respaldo generados al activar MFA. Se almacenan como hash bcrypt. Cada código es de un solo uso. Expiran a los 6 meses.

**trusted_devices**: Dispositivos que el usuario marcó como "confiables por 30 días". El `token_hash` es un token único aleatorio guardado en cookie HttpOnly segura.

**leagues**: Ligas/competiciones. `external_id` es el ID usado por el provider actual.

**teams**: Equipos. `external_id` del provider.

**matches**: Partidos. `external_id` único del provider (ej: "IHCq3ARL"). Almacena resultado final, penales si aplica.

**match_statistics**: Estadísticas por partido. Cada registro es una categoría (posesión, tiros, etc.). `period` diferencia stats del primer/segundo tiempo o completo.

**access_logs**: Auditoría. Cada intento de login (éxito o fallo), verificación MFA, logout queda registrado.

### 3.3 Relaciones Clave

- users 1:N → mfa_methods
- users 1:N → recovery_codes
- users 1:N → trusted_devices
- users 1:N → access_logs
- leagues 1:N → matches
- teams 1:N → matches (como home_team y away_team)
- matches 1:N → match_statistics

---

## 4. Sistema de Autenticación — Flujo Completo

### 4.1 Registro

```
POST /api/auth/register/
Body: { email, password, password2 }
Response: 201 { user_id, email }
```

### 4.2 Login sin MFA

```
POST /api/auth/login/
Body: { email, password }
Response: 200 { access, refresh, user }
```

### 4.3 Login con MFA

```
Paso 1:
POST /api/auth/login/
Body: { email, password }
Response: 200 {
    "mfa_required": true,
    "mfa_methods": ["email", "totp"],
    "session_token": "temp_token_5min"
}

Paso 2 (MFA Email):
POST /api/auth/mfa/send-code/
Body: { session_token }
→ Código enviado al email

POST /api/auth/mfa/verify/
Body: { session_token, code, method: "email" }
Response: 200 { access, refresh, user }

Paso 2 (MFA TOTP):
POST /api/auth/mfa/verify/
Body: { session_token, code, method: "totp" }
Response: 200 { access, refresh, user }
```

### 4.4 Configuración MFA

**MFA Email:**
```
POST /api/auth/mfa/setup/email/
Body: { email (opcional) }
Response: 200 { success: true }
```

**MFA TOTP (Google Authenticator):**
```
Paso 1 - Obtener QR:
GET /api/auth/mfa/setup/totp/
Response: 200 {
    "secret": "JBSWY3DPEHPK3PXP",
    "qr_code": "data:image/png;base64,...",
    "uri": "otpauth://totp/SportAnalysis:user@email.com?secret=...&issuer=SportAnalysis"
}

Paso 2 - Confirmar:
POST /api/auth/mfa/setup/totp/confirm/
Body: { secret, code }
Response: 200 { success: true }
```

### 4.5 TOTP — Explicación Técnica

**¿Qué es TOTP?**
Time-based One-Time Password (RFC 6238). Genera códigos de 6 dígitos que cambian cada 30 segundos.

**Componentes:**
- Clave secreta compartida (32 caracteres BASE32)
- Tiempo actual en intervalos de 30 segundos
- Algoritmo HMAC-SHA1

**¿Qué contiene el QR?**
```
otpauth://totp/{issuer}:{email}?secret={BASE32_SECRET}&issuer={issuer}&algorithm=SHA1&digits=6&period=30
```

**¿Qué se guarda en BD?**
- `secret_key`: La clave secreta encriptada con Fernet (AES-128-CBC + HMAC)
- El QR no se guarda, se genera en memoria cada vez

**¿Cómo se valida? (backend)**
```python
import pyotp
totp = pyotp.TOTP(secret_key)
is_valid = totp.verify(code, valid_window=1)  # ±1 intervalo de 30s
```

### 4.6 Recovery Codes

```
POST /api/auth/mfa/recovery-codes/
Response: 200 { codes: ["ABC123DEF456", ...] }
// 10 códigos, solo se muestran UNA vez

POST /api/auth/mfa/recovery/use/
Body: { code }
Response: 200 { access, refresh }
```

**Generación:** `secrets.token_hex(6)` → 12 caracteres hex
**Almacenamiento:** hash bcrypt
**Uso:** un solo uso, al agotarse se bloquea la cuenta

### 4.7 Dispositivos Confiables

Flujo:
1. Usuario hace login + MFA exitoso
2. Opcionalmente envía `POST /api/auth/trust-device/`
3. Backend genera token JWT con expiración 30 días
4. Token se almacena en cookie HttpOnly + Secure
5. En próximos logins, si el token es válido, se omite MFA

```
POST /api/auth/trust-device/
Body: { device_name: "Mi Laptop" }
Response: Set-Cookie: trusted_device=token; HttpOnly; Secure; Max-Age=2592000
```

---

## 5. API REST — Endpoints Completos

### 5.1 Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Crear cuenta |
| POST | `/api/auth/login/` | Login (paso 1) |
| POST | `/api/auth/mfa/verify/` | Verificar código MFA |
| POST | `/api/auth/mfa/send-code/` | Enviar código por email |
| GET | `/api/auth/mfa/setup/totp/` | Obtener QR + secret |
| POST | `/api/auth/mfa/setup/totp/confirm/` | Confirmar TOTP |
| POST | `/api/auth/mfa/setup/email/` | Activar MFA email |
| GET | `/api/auth/mfa/recovery-codes/` | Obtener recovery codes |
| POST | `/api/auth/mfa/recovery/use/` | Usar recovery code |
| POST | `/api/auth/trust-device/` | Confiar dispositivo |
| POST | `/api/auth/refresh/` | Refresh JWT |
| POST | `/api/auth/logout/` | Revocar tokens |
| GET | `/api/auth/me/` | Perfil usuario |
| PUT | `/api/auth/me/` | Actualizar perfil |

### 5.2 Deportes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/leagues/` | Listar ligas (paginado, filtro país) |
| GET | `/api/leagues/{id}/` | Detalle liga |
| GET | `/api/leagues/{id}/matches/` | Partidos de una liga |
| GET | `/api/teams/` | Buscar equipos (?q=nombre) |
| GET | `/api/teams/{id}/` | Detalle equipo |
| GET | `/api/teams/{id}/matches/` | Partidos de un equipo |
| GET | `/api/matches/` | Listar partidos (filtros varios) |
| GET | `/api/matches/{id}/` | Detalle partido + stats |
| GET | `/api/h2h/` | H2H (?team_a=X&team_b=Y) |

### 5.3 Analíticas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/analytics/teams/{id}/form/` | Últimos N partidos (rachas) |
| GET | `/api/analytics/teams/{id}/averages/` | Promedio goles F/A |
| GET | `/api/analytics/matches/{id}/probabilities/` | % Over/Under/BTTS/1X2 |
| GET | `/api/analytics/h2h/stats/` | Stats H2H + probabilidades |
| GET | `/api/analytics/compare/` | Comparativa 2+ equipos |

---

## 6. Seguridad

### 6.1 Capas de Seguridad

1. **HTTPS**: Let's Encrypt + Certbot
2. **CORS**: Solo frontend permitido
3. **JWT**: Access 15 min, Refresh 7 días, con blacklist
4. **Rate Limiting**:
   - Login: 5 intentos/minuto por IP
   - MFA verify: 3 intentos/minuto
   - API general: 100 requests/minuto
5. **Bloqueo temporal**: 5 intentos fallidos → 15 min bloqueo
6. **Password**: 8+ chars, mayúscula, número, especial
7. **Auditoría**: Todos los eventos de auth registrados

### 6.2 Variables de Entorno (.env)

```env
# Django
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# Database (Neon)
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
EMAIL_USE_TLS=True

# Encryption
ENCRYPTION_KEY=base64-64-char-key

# Frontend
FRONTEND_URL=http://localhost:4200
```

---

## 7. Integración FlashscoreScraping

### 7.1 Estrategia

Ejecutar el scraper Node.js como subproceso desde un comando Django, parsear el JSON de salida y mapearlo a los modelos.

### 7.2 Provider Abstraction

```python
# providers/base.py
class SportsProvider(ABC):
    @abstractmethod
    def fetch_leagues(self) -> list[dict]: ...
    @abstractmethod
    def fetch_matches(self, league_id: str, season: str) -> list[dict]: ...
    @abstractmethod
    def fetch_match_detail(self, match_id: str) -> dict: ...
```

### 7.3 FlashscoreProvider

```python
class FlashscoreProvider(SportsProvider):
    def fetch_matches(self, country, league):
        result = subprocess.run(
            ['npm', 'run', 'start', f'country={country}', f'league={league}', 'fileType=json'],
            cwd=settings.FLASHSCORE_SCRAPER_PATH,
            capture_output=True, text=True, timeout=300
        )
        return json.loads(result.stdout)
```

### 7.4 Comando Django

```bash
python manage.py scrape_flashscore --country=brazil --league=serie-a-2023
```

---

## 8. Roadmap de Implementación

### Fase 1: Fundación — Pasos 1-9
- [x] **Paso 0:** Crear guía SPORT-ANALYSIS-GUIDE.md
- [ ] **Paso 1:** Inicializar proyectos Django + Angular
- [ ] **Paso 2:** Configurar settings, requirements, .env
- [ ] **Paso 3:** Crear modelos y migraciones
- [ ] **Paso 4:** Estructura frontend con módulos

### Fase 2: Scraping y Deportes — Pasos 10-14
### Fase 3: Autenticación y MFA — Pasos 15-24
### Fase 4: Analytics — Pasos 25-31
### Fase 5: Seguridad y Despliegue — Pasos 32-39

---

## 9. Convenciones de Desarrollo

### Git Workflow
```
main ← develop ← feature/*
```

### Commits (Conventional Commits)
```
feat: add MFA TOTP authentication
fix: correct over/under calculation
chore: update requirements
docs: add API documentation
refactor: extract SportsProvider
style: format with black
test: add login endpoint tests
```

### Backend
- PEP 8, Black, isort, Type hints
- ViewSets + Serializers + Permissions
- Model: `verbose_name` y `verbose_name_plural` en español

### Frontend
- Angular 19 standalone components
- Lazy loading modules
- OnPush change detection
- Angular Material components

---

## 10. Despliegue en Producción

### Servidor (VPS - DigitalOcean/Linode/Cloud)
- Ubuntu 24.04 LTS
- Nginx como reverse proxy
- Gunicorn + systemd
- PostgreSQL via Neon (externo)

### Pasos de Despliegue
1. Configurar VPS con Ubuntu
2. Instalar Python, Node.js, Nginx
3. Clonar repositorios
4. Configurar entorno virtual + dependencias
5. Configurar Nginx con Let's Encrypt SSL
6. Configurar Gunicorn con systemd
7. Build de Angular → servir con Nginx
8. Variables de entorno en producción
9. Backup automático de BD

---

*Documento creado como guía completa para el desarrollo de la plataforma Sport Analysis.*
