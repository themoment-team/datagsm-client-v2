'use client';

import { useEffect, useState } from 'react';

// 값이 delay(ms) 동안 바뀌지 않으면 그 값을 준다. 검색어를 한 글자씩 요청하지 않게 한다.
export const useDebouncedValue = <T>(value: T, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
