import { mountMap } from './atlas/map.js'
import { mountDrawer } from './components/drawer.js'
import { mountExperiment } from './components/experiment.js'
import { startRouter } from './core/router.js'

const map = mountMap()
const lab = mountExperiment()
startRouter(mountDrawer(map, lab))
