import type { ApiMessageResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { del } from '@/shared/api';

import { clientQueries } from './clientQueries';
import { CLIENT_URL } from './clientUrl';

export const useDeleteClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientId: string) => del<ApiMessageResponse>(CLIENT_URL.detail(clientId)),
    onSuccess: (_, clientId) => {
      queryClient.removeQueries({ queryKey: [...clientQueries.usages(), clientId] });
      return queryClient.invalidateQueries({ queryKey: clientQueries.list().queryKey });
    },
  });
};
