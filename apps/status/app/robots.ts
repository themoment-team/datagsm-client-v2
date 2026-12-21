import { createPublicRobots } from '@datagsm/core/shared/seo';

import { env } from '@/shared/config';

const robots = () => createPublicRobots(env.APP_STATUS_URL);

export default robots;
