# 🎓 PractiIZY
### Sistema de Seguimiento y Validación de Prácticas Profesionales

PractiIZY es una aplicación web diseñada para gestionar, registrar, supervisar y validar las horas de práctica profesional de los estudiantes, permitiendo realizar un seguimiento organizado de las actividades desarrolladas hasta completar la meta institucional de **160 horas aprobadas**.

La plataforma implementa un sistema de validación secuencial mediante los roles de Estudiante, Supervisor y Tutor Académico, garantizando la trazabilidad de las actividades, el control de acceso y la generación de constancias de cumplimiento.

---

## 📌 Tabla de contenido

1. Descripción del proyecto
2. Objetivos
3. Funcionalidades principales
4. Roles del sistema
5. Tecnologías utilizadas
6. Arquitectura del proyecto
7. Modelo de datos
8. Reglas de negocio
9. Requisitos previos
10. Instalación y ejecución
11. Estructura del proyecto
12. Seguridad
13. Casos de prueba
14. Autoría

---

## 1. Descripción del proyecto

PractiIZY surge como una solución tecnológica para facilitar la administración y el seguimiento de las prácticas profesionales.

El sistema permite que los estudiantes registren sus actividades diarias, indiquen las horas realizadas y consulten su progreso. Posteriormente, estas actividades son revisadas por un Supervisor y un Tutor Académico, quienes tienen la responsabilidad de aprobar o rechazar las bitácoras.

La aplicación calcula automáticamente las horas aprobadas, pendientes y rechazadas, tomando como referencia una meta de 160 horas.

Una vez alcanzado el cumplimiento de esta meta, el sistema genera una constancia de finalización de prácticas que puede imprimirse o guardarse en formato PDF.

## 2. Objetivos

### Objetivo general

Desarrollar una plataforma web que permita gestionar y validar el cumplimiento de las prácticas profesionales mediante un sistema de registro de actividades, seguimiento de horas y aprobación secuencial.

### Objetivos específicos

- Implementar autenticación y control de acceso según los roles del sistema.
- Permitir el registro y consulta de bitácoras de actividades.
- Implementar un proceso de revisión y aprobación entre Supervisor y Tutor.
- Garantizar la trazabilidad de las decisiones y observaciones.
- Calcular automáticamente el progreso de las prácticas.
- Generar una constancia cuando se completen las 160 horas aprobadas.

## 3. Funcionalidades principales

| Módulo | Descripción |
|---|---|
| Autenticación | Inicio y cierre de sesión con credenciales. |
| Gestión de bitácoras | Registro de fechas, horas y actividades. |
| Validación de Supervisor | Aprobación o rechazo de bitácoras. |
| Validación de Tutor | Segunda revisión después de la aprobación del Supervisor. |
| Seguimiento | Consulta de estados, comentarios y fechas de revisión. |
| Progreso académico | Cálculo de horas aprobadas, pendientes, rechazadas y restantes. |
| Filtros | Consulta de estudiantes según cumplimiento de horas. |
| Certificación | Generación de constancia al completar las 160 horas. |

## 4. Roles del sistema

### 👨‍🎓 Estudiante

- Iniciar y cerrar sesión.
- Registrar nuevas bitácoras.
- Consultar sus actividades.
- Visualizar el estado de sus bitácoras.
- Consultar el progreso de sus horas.
- Generar su constancia al completar las 160 horas aprobadas.

### 👨‍💼 Supervisor

- Consultar las bitácoras de los estudiantes.
- Aprobar o rechazar actividades.
- Registrar observaciones obligatorias cuando rechaza una bitácora.
- Consultar el progreso de los estudiantes.
- Filtrar estudiantes según el cumplimiento de horas.

### 👩‍🏫 Tutor Académico

- Consultar las bitácoras previamente aprobadas por el Supervisor.
- Realizar la segunda validación.
- Aprobar o rechazar las actividades.
- Registrar observaciones y fechas de revisión.
- Consultar el avance académico de los estudiantes.

## 5. Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| JavaScript | Lenguaje principal de programación. |
| Node.js | Entorno de ejecución del servidor. |
| Express.js | Framework para la construcción de la aplicación web y API. |
| SQLite | Sistema de gestión de base de datos relacional. |
| HTML5 | Estructura de las interfaces. |
| CSS3 | Diseño y presentación visual. |
| Programación Orientada a Objetos | Organización de modelos y reglas de negocio. |
| API REST | Comunicación entre la interfaz y el servidor. |

## 6. Arquitectura del proyecto

PractiIZY utiliza una arquitectura web monolítica con separación de responsabilidades.

Sus principales componentes son:

- **Presentación:** interfaz web ubicada en `public/index.html`.
- **Controladores y rutas:** gestionan las solicitudes HTTP y los endpoints de la API.
- **Servicios:** contienen la lógica de negocio.
- **Modelos:** representan las entidades y sus reglas de comportamiento.
- **Persistencia:** administra la información mediante SQLite.

### Principales clases y servicios

**Modelos**

- `Usuario`: administra los datos del usuario, roles, protección de contraseñas y permisos.
- `Bitacora`: representa las actividades registradas y controla las transiciones de estados.

**Servicios**

- `AuthService`: administra la autenticación y las sesiones.
- `BitacoraService`: coordina el registro, consulta y revisión de bitácoras.
- `ProgresoCalculadora`: calcula las horas y determina el cumplimiento de la meta.

**Persistencia**

- `DatabaseManager`: inicializa y administra la base de datos SQLite.

## 7. Modelo de datos

La aplicación utiliza una base de datos SQLite almacenada localmente en:

`data/practiizy.db`

El modelo relacional contempla cuatro entidades principales:

| Tabla | Responsabilidad |
|---|---|
| usuarios | Información personal, correo, contraseña protegida y rol. |
| sesiones | Registro y vigencia de los tokens de autenticación. |
| bitacoras | Actividades, horas, estados, observaciones y fechas de revisión. |
| certificaciones | Constancias emitidas, códigos de verificación y fechas. |

Las relaciones entre las entidades permiten mantener la integridad y trazabilidad de la información.

## 8. Reglas de negocio

### Validación de bitácoras

El proceso de aprobación sigue una secuencia obligatoria:

1. El estudiante registra una bitácora.
2. El Supervisor revisa la actividad.
3. Si el Supervisor aprueba, la bitácora queda habilitada para revisión del Tutor.
4. El Tutor realiza la segunda validación.
5. Cuando ambos aprueban, las horas se contabilizan como aprobadas.
6. Si alguno rechaza, debe registrar el motivo correspondiente.

### Cálculo de horas

La plataforma clasifica las horas en:

- Horas aprobadas.
- Horas pendientes.
- Horas rechazadas.
- Horas restantes para completar las 160 horas.

Solamente se contabilizan como aprobadas las horas que cuentan con la aprobación de ambos responsables.

### Generación de constancia

Al completar las 160 horas aprobadas, el sistema registra la certificación y permite generar una constancia imprimible o guardable en PDF.

## 9. Requisitos previos

Para ejecutar el proyecto se requiere:

- Node.js instalado.
- npm (administrador de paquetes de Node.js).
- Git, para clonar el repositorio.
- Navegador web actualizado.

No es necesario instalar un servidor de base de datos independiente, debido a que el proyecto utiliza SQLite.

## 10. Instalación y ejecución

### 10.1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

### 10.2. Ingresar al directorio

```bash
cd PractiIZY
```

### 10.3. Instalar dependencias

```bash
npm install
```

### 10.4. Configurar la aplicación

Verificar la configuración del servidor y los parámetros necesarios para iniciar la aplicación.

La base de datos SQLite se administra mediante `DatabaseManager`, utilizando el archivo local `data/practiizy.db`.

### 10.5. Ejecutar el proyecto

El comando de inicio depende del script configurado en `package.json`.

Una vez verificado, se debe ejecutar el comando correspondiente y acceder a la dirección local que indique el servidor.

> Nota: Antes de publicar esta sección como definitiva, se deben confirmar el script de inicio, el puerto y los requisitos de configuración del repositorio.

## 11. Estructura del proyecto

La organización lógica de PractiIZY contempla los siguientes componentes:

PractiIZY/
│
├── public/
│   └── index.html
│
├── data/
│   └── practiizy.db
│
├── Modelos/
│   ├── Usuario.js
│   └── Bitacora.js
│
├── Servicios/
│   ├── AuthService.js
│   ├── BitacoraService.js
│   └── ProgresoCalculadora.js
│
├── DatabaseManager.js
│
├── Rutas y controladores
│
├── package.json
│
└── README.md

Nota: El esquema representa los componentes arquitectónicos documentados. Los nombres y las rutas de las carpetas deben ajustarse a la estructura física real del repositorio.

## 12. Seguridad

PractiIZY incorpora mecanismos para proteger la información y controlar las operaciones del sistema:

- Almacenamiento de contraseñas mediante funciones de derivación criptográfica.
- Autenticación mediante tokens Bearer.
- Validación de sesiones en el servidor.
- Control de permisos según el rol del usuario.
- Restricción de operaciones no autorizadas.
- Validación de datos antes de su almacenamiento.
- Registro de fechas y observaciones durante las revisiones.

## 13. Casos de prueba

Se contemplan escenarios de validación para comprobar:

1. Inicio de sesión con credenciales válidas e inválidas.
2. Registro de bitácoras por estudiantes.
3. Aprobación de actividades por el Supervisor.
4. Rechazo de bitácoras con observaciones obligatorias.
5. Validación secuencial del Tutor.
6. Cálculo y filtrado de horas de práctica.
7. Generación de constancias al completar las 160 horas.
8. Restricción de operaciones según el rol autenticado.

## 14. Autoría

**Proyecto:** PractiIZY – Sistema de Seguimiento y Validación de Prácticas Profesionales.

**Autores:**
- Oscar Mauricio Jaimes.
- Samuel Bejarano.

**Institución:** Corporación Universitaria Iberoamericana.

**Asignatura:** Desarrollo de Software / Gestión de Prácticas Profesionales.

---

**PractiIZY – Tecnología para el seguimiento, control y validación de las prácticas profesionales.**