import { app } from './app.express';
import { ENV } from './lib/env';

app.listen(ENV.PORT, () => {
  console.log(`listening on http://localhost:${ENV.PORT}`);

});
