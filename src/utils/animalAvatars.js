import gatoImg from '../../assets/frontend-references/gato.png';
import perroImg from '../../assets/frontend-references/perro.png';
import chanchoImg from '../../assets/frontend-references/chancho.png';
import sapoImg from '../../assets/frontend-references/sapo.png';
import conejoImg from '../../assets/frontend-references/conejo.png';
import zorroImg from '../../assets/frontend-references/zorro.png';
import osoImg from '../../assets/frontend-references/oso.png';
import pandaImg from '../../assets/frontend-references/panda.png';
import mapacheImg from '../../assets/frontend-references/mapache.png';
import koalaImg from '../../assets/frontend-references/koala.png';
import monoImg from '../../assets/frontend-references/mono.png';
import vacaImg from '../../assets/frontend-references/vaca.png';
import patoImg from '../../assets/frontend-references/pato.png';
import buhoImg from '../../assets/frontend-references/buho.png';
import cocodriloImg from '../../assets/frontend-references/cocodrilo.png';
import ciervoImg from '../../assets/frontend-references/animal16.png';
import focaImg from '../assets/animales-ebrios/foca.webp';
import gaviotaImg from '../assets/animales-ebrios/gaviota.webp';
import pezImg from '../assets/animales-ebrios/pez.webp';
import tiburonImg from '../assets/animales-ebrios/tiburon.webp';

export const ANIMAL_AVATARS = [
  { id: 'gato', name: 'Gato', image: gatoImg, phrase: 'El curado mañoso' },
  { id: 'perro', name: 'Perro', image: perroImg, phrase: 'El fiel chupa-gratis' },
  { id: 'chancho', name: 'Chancho', image: chanchoImg, phrase: 'Inspector de picoteos' },
  { id: 'sapo', name: 'Sapo', image: sapoImg, phrase: 'Se sabe todos los cahuines' },
  { id: 'conejo', name: 'Conejo', image: conejoImg, phrase: 'Llega a puro salto' },
  { id: 'zorro', name: 'Zorro', image: zorroImg, phrase: 'Tiene un plan B para todo' },
  { id: 'oso', name: 'Oso', image: osoImg, phrase: 'El que da jugo pesado' },
  { id: 'panda', name: 'Panda', image: pandaImg, phrase: 'Campeón del recreo' },
  { id: 'mapache', name: 'Mapache', image: mapacheImg, phrase: 'Se ofrece a cuidar los snacks' },
  { id: 'koala', name: 'Koala', image: koalaImg, phrase: 'Abraza hasta los cojines' },
  { id: 'mono', name: 'Mono', image: monoImg, phrase: 'Cuenta el chiste dos veces' },
  { id: 'vaca', name: 'Vaca', image: vacaImg, phrase: 'Se ríe con un muuu' },
  { id: 'pato', name: 'Pato', image: patoImg, phrase: 'Hace cuac cuando duda' },
  { id: 'buho', name: 'Búho', image: buhoImg, phrase: 'Se sabe el final del cuento' },
  { id: 'cocodrilo', name: 'Cocodrilo', image: cocodriloImg, phrase: 'Boca Suelta' },
  { id: 'ciervo', name: 'Ciervo', image: ciervoImg, phrase: 'Se echa la talla con astas' },
];

const compatibleAvatars = [
  { id: 'tiburon', name: 'Tiburón', image: tiburonImg, phrase: 'Depredador del bar' },
  { id: 'foca', name: 'Foca', image: focaImg, phrase: 'Aplaude cualquier trago' },
  { id: 'gaviota', name: 'Gaviota', image: gaviotaImg, phrase: 'Pica todo lo ajeno' },
  { id: 'pez', name: 'Pez', image: pezImg, phrase: 'Toma como condenado' },
];

const avatarsById = new Map([...ANIMAL_AVATARS, ...compatibleAvatars].map((avatar) => [avatar.id, avatar]));

export function getAnimalAvatar(animalId) {
  return avatarsById.get(animalId) ?? avatarsById.get('perro');
}
