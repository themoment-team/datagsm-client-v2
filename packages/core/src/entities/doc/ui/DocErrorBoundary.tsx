'use client';

import { Component, type ReactNode } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { EmptyState } from '@datagsm/core/shared/ui/empty-state';

interface DocErrorBoundaryProps {
  children: ReactNode;
}

interface DocErrorBoundaryState {
  failed: boolean;
}

// 관련 문서 칸에서 본문을 불러오지 못했을 때(배포 뒤 예전 청크를 못 받는 경우 등) 칸 안에서만 오류를 보여 준다.
// 경계가 없으면 오류가 기능 화면의 error.tsx까지 올라가 화면 전체가 오류 화면으로 바뀐다.
// '다시 시도'는 다시 그려 본문을 새로 불러온다. 실패한 불러오기는 DocContent가 캐시에서 지운다.
// 오류 경계는 클래스 컴포넌트로만 만들 수 있다.
export class DocErrorBoundary extends Component<DocErrorBoundaryProps, DocErrorBoundaryState> {
  state: DocErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): DocErrorBoundaryState {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <EmptyState
        title="문서를 불러오지 못했습니다"
        description="잠시 후 다시 시도하세요."
        action={
          <Button variant="secondary" onClick={() => this.setState({ failed: false })}>
            다시 시도
          </Button>
        }
      />
    );
  }
}
