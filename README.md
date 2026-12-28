# LaVaca API

API REST del proyecto LaVaca, una aplicación que permite gestionar vacas, metas de ahorro, aportes y las interacciones entre sus usuarios.

Este proyecto fue desarrollado individualmente como parte de la asignatura de Arquitectura de Software de la carrera de Desarrollo de Software de la ESPAM MFL.

## Información del proyecto

- **Proyecto:** LaVaca
- **Desarrolladora:** Gina Sarahi Calderón Jara
- **Framework:** NestJS
- **Lenguaje:** TypeScript
- **Arquitectura:** Arquitectura en capas
- **Almacenamiento:** Repositorios en memoria

## Tecnologías utilizadas

- [NestJS](https://nestjs.com/): framework para desarrollar aplicaciones del lado del servidor.
- TypeScript: lenguaje utilizado para implementar la lógica de la aplicación.
- Node.js: entorno de ejecución.
- Vitest: herramienta utilizada para ejecutar las pruebas automatizadas.

## Arquitectura

El proyecto utiliza una **arquitectura en capas**, que permite organizar las responsabilidades de la aplicación y mantener el código separado según su función.

La estructura principal se organiza en:

- **Controllers:** reciben las solicitudes HTTP y gestionan las respuestas.
- **Services:** contienen la lógica y las reglas de negocio.
- **Repositories:** gestionan el almacenamiento y la consulta de información.
- **Entities:** representan las entidades principales del sistema.
- **DTOs:** permiten definir y validar los datos que recibe la API.

## Almacenamiento de datos

La aplicación utiliza **repositorios en memoria** para almacenar y consultar la información durante la ejecución.

Este mecanismo permite realizar las operaciones del sistema sin utilizar una base de datos externa. Los datos almacenados se reinician cuando la aplicación se detiene.

## Módulos desarrollados

El proyecto cuenta con los siguientes módulos:

| Módulo | Descripción |
|---|---|
| Usuarios | Gestiona la información de los usuarios. |
| Autenticación | Gestiona el registro, inicio de sesión, recuperación de contraseña y actualización del perfil. |
| Metas | Permite crear, consultar y gestionar las metas de ahorro. |
| Amigos | Gestiona las relaciones, solicitudes e invitaciones entre usuarios. |
| Aportes | Gestiona los aportes realizados a las metas. |
| Notificaciones | Permite enviar, consultar y marcar notificaciones como leídas. |
| Administración | Gestiona las operaciones administrativas y consulta métricas del sistema. |
| Reportes | Genera reportes de metas mensuales y de los usuarios con mayor cantidad de aportes aprobados. |

## Estructura del proyecto

```text
src/
├── controllers/
├── services/
├── repositories/
├── entities/
├── dtos/
├── app.module.ts
└── main.ts
```

La estructura separa las responsabilidades de cada capa para facilitar la organización, el mantenimiento y la ampliación de la aplicación.

## Instalación y ejecución

### Requisitos previos

- Node.js
- npm

### 1. Clonar el repositorio

```bash
git clone https://github.com/Arquitectura-de-Software-ESPAM-MFL/Calderon_API_LaVaca_.git
```

### 2. Ingresar al proyecto

```bash
cd Calderon_API_LaVaca
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Ejecutar en modo desarrollo

```bash
npm run start:dev
```

## Pruebas

Para ejecutar las pruebas automatizadas:

```bash
npm test
```

Para comprobar que el proyecto compile correctamente:

```bash
npm run build
```

## Desarrolladora

**Gina Sarahi Calderón Jara**

Desarrollo individual de los módulos de usuarios, autenticación, metas, amigos, aportes, notificaciones, administración y reportes.

---

**LaVaca API** — Proyecto académico de Arquitectura de Software, ESPAM MFL.