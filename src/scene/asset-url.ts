// Folia only serves JS modules. Embed the original MIT models as data URLs.
import cassette from '../../assets/archive-cassette.glb'
import assembly from '../../assets/archive-assembly.glb'
export const assetUrl = (path:string) => path.endsWith('assembly.glb') ? assembly : cassette
