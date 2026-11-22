// frontend/src/app.js

import { initRouter } from './router.js';
import { initCompose} from './compose.js';
import { loadInbox } from './inbox.js';

initRouter({ inbox: loadInbox });
initCompose();
