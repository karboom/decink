// shadcn/ui sandbox entry. The stylesheets are the Vue sandbox's own
// (`preview/shadcn.css` holds the `sc-*` classes both shadcn flavors share), so
// the two documents look identical; only the renderer differs.

import { boot, type SandboxState } from './boot'
import reactShadcnAdapter from '../adapter/react-shadcn'
import ShadcnGallery from './gallery/shadcn'
import { SandboxRoot } from './SandboxRoot'
import { shadcnPageRegistry } from './page-registry-shadcn'
import '../preview/shadcn.css'
import '../preview/styles.css'
import '../preview/presets.css'
import '../preview/blocks.css'

boot(
  reactShadcnAdapter,
  (props: SandboxState) => <SandboxRoot {...props} Wall={ShadcnGallery} registry={shadcnPageRegistry} />,
  'mode-shadcn',
)
