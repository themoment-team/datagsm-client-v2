import { expect, it } from 'vitest';

import type { HarnessRepository } from '../model/types';
import {
  getRepositoryName,
  getRepositoryOwnerLabel,
  getRepositoryRoute,
  isRepositoryAt,
} from './repository';

const github: HarnessRepository = {
  owner: 'themoment-team',
  repo: 'datagsm-server',
  fullName: 'themoment-team/datagsm-server',
  url: 'https://github.com/themoment-team/datagsm-server',
  supported: true,
  installed: true,
  enabled: true,
  projects: [],
};

const gitlab: HarnessRepository = {
  owner: null,
  repo: null,
  fullName: null,
  url: 'https://gitlab.com/gsm/backend/meal-bot',
  supported: false,
  installed: false,
  enabled: null,
  projects: [],
};

it('GitHub 저장소는 owner·repo를 그대로 쓴다', () => {
  expect(getRepositoryName(github)).toBe('datagsm-server');
  expect(getRepositoryOwnerLabel(github)).toBe('themoment-team');
  expect(getRepositoryRoute(github)).toEqual({ owner: 'themoment-team', repo: 'datagsm-server' });
});

it('지원하지 않는 주소는 주소에서 이름·경로·상세 주소 값을 꺼낸다', () => {
  expect(getRepositoryName(gitlab)).toBe('meal-bot');
  expect(getRepositoryOwnerLabel(gitlab)).toBe('gitlab.com/gsm/backend');
  expect(getRepositoryRoute(gitlab)).toEqual({ owner: 'gitlab.com~gsm~backend', repo: 'meal-bot' });
  expect(isRepositoryAt(gitlab, { owner: 'gitlab.com~gsm~backend', repo: 'meal-bot' })).toBe(true);
  expect(isRepositoryAt(gitlab, null)).toBe(false);
});

it('끝 두 조각이 같아도 호스트나 앞 경로가 다르면 다른 상세 주소다', () => {
  const route = getRepositoryRoute(gitlab);
  const bitbucket = { ...gitlab, url: 'https://bitbucket.org/gsm/backend/meal-bot' };
  const githubSameName = { ...github, owner: 'backend', repo: 'meal-bot' };

  expect(isRepositoryAt(bitbucket, route)).toBe(false);
  expect(isRepositoryAt(githubSameName, route)).toBe(false);
  expect(isRepositoryAt(gitlab, { owner: 'backend', repo: 'meal-bot' })).toBe(false);
});
