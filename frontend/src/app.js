// frontend/src/app.js

import { initRouter } from './router.js';
import { initCompose} from './compose.js';
import { showInbox } from './inbox.js';

initRouter({ inbox: showInbox });
initCompose();
