import { cn } from '@datagsm/core/shared/lib';
import { fieldBoxVariants } from '@datagsm/core/shared/ui/form-field';
import { SearchIcon } from '@datagsm/core/shared/ui/icon';

interface SearchFieldProps {
  // 입력칸 이름이자 placeholder다(예: '문서 검색'). 칸에 따로 라벨이 없어 화면 리더는 이 글자로 읽는다.
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

// Figma DataGSMv2 "doc search"(관련 문서 칸 745:2038, 문서 목록 칸 1101:113045 공통)를 옮겼다.
// - 높이 48, 좌우 16, 1px line 선, 모서리 4, 왼쪽 search 아이콘(wf/text-muted)과 간격 8, 글자 body-16-regular.
// - TextField에는 입력칸 안 왼쪽 자리가 없어 선·포커스 표시만 fieldBoxVariants로 같이 쓴다.
// - 검색 결과를 어떻게 보여 줄지는 쓰는 쪽이 정한다. 브라우저 기본 지우기 버튼은 Figma에 없어 숨긴다.
export const SearchField = ({ label, value, onChange, className }: SearchFieldProps) => (
  <label
    className={cn(
      fieldBoxVariants(),
      'flex h-12 cursor-text items-center gap-2 px-4 text-foreground-muted',
      className,
    )}
  >
    <SearchIcon />
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-full min-w-0 flex-1 text-body-16-regular text-foreground outline-none placeholder:text-foreground-muted [&::-webkit-search-cancel-button]:appearance-none"
    />
  </label>
);
