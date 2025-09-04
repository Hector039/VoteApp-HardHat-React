# VoteProject

Este proyecto es un sistema de votación descentralizado desarrollado con Solidity y Hardhat. Permite a un administrador crear una votación, agregar candidatos, aprobar votantes y gestionar el proceso de votación de forma transparente en la blockchain.

## Características

- **Administración de candidatos:** El administrador puede agregar candidatos.
- **Solicitud y aprobación de voto:** Los usuarios solicitan votar y el administrador aprueba su participación.
- **Votación segura:** Solo los votantes aprobados pueden votar.
- **Eventos:** El contrato emite eventos para cada acción relevante (nuevo candidato, cambio de estado, etc).
- **Resultados transparentes:** Cualquier usuario puede consultar los resultados finales.

## Requisitos previos

- Node.js (v16+ recomendado)
- [Ganache CLI](https://trufflesuite.com/ganache/) corriendo en `127.0.0.1:8545`
- [Hardhat](https://hardhat.org/)

## Instalación

1. Clona el repositorio y entra en la carpeta del proyecto:

   ```sh
   git clone <url-del-repo>
   cd voteProject
   ```

2. Instala las dependencias:

   ```sh
   npm install
   ```

3. Asegúrate de tener Ganache CLI corriendo:
   ```sh
   ganache-cli
   ```

## Configuración de la red

En `hardhat.config.ts` debe existir una sección como esta:

```typescript
networks: {
  ganache: {
    url: "http://127.0.0.1:8545",
  },
  // ...otras redes
},
```

## Despliegue y prueba

1. **Compila los contratos:**

   ```sh
   npx hardhat compile
   ```

2. **Ejecuta el script de votación:**
   ```sh
   npx hardhat run scripts/voteScript.ts
   ```
   o
   ```sh
   npx hardhat run scripts/justDeploy.ts
   ```

Esto desplegará el contrato, agregará candidatos, aprobará votantes, realizará la votación y mostrará los resultados en consola.

## Estructura del proyecto

- `contracts/`: Contratos inteligentes en Solidity.
- `scripts/`: Scripts de despliegue y prueba (por ejemplo, `voteScript.ts`).
- `test/`: Pruebas automatizadas (si las hay).

## Notas

- El script asume que Ganache está corriendo y provee cuentas con fondos.
- Puedes modificar el script para agregar más candidatos, votantes o personalizar el flujo.

---

**Autor:**  
Hector Mandril

**Licencia:**  
MIT
