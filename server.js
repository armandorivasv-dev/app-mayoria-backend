import 'dotenv/config';
import app from './app.js';
import { APP_CONFIG } from './config/app.config.js';

app.listen(APP_CONFIG.PORT, () => {
  console.log(`Backend running on port ${APP_CONFIG.PORT}`);
});
