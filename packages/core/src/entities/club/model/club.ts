export type ClubType = 'MAJOR_CLUB' | 'AUTONOMOUS_CLUB';

export type ClubStatus = 'ACTIVE' | 'ABOLISHED';

// GET /v1/clubs의 동아리 하나다. 서버는 부장, 부원, 창설·폐지 학년도도 함께 주지만 쓰는 값만 적는다.
// 화면에서 더 필요해지면 서버 ClubResDto를 보고 여기에 더한다.
export interface Club {
  id: number;
  name: string;
  type: ClubType;
  status: ClubStatus;
}

export interface ClubList {
  totalPages: number;
  totalElements: number;
  clubs: Club[];
}

export interface ClubListParams {
  // 0부터 센다.
  page: number;
  // 서버 상한은 1000이다.
  size: number;
  sortBy: 'ID' | 'NAME' | 'TYPE' | 'FOUNDED_YEAR' | 'STATUS';
  clubName?: string;
  clubType?: ClubType;
  clubStatus?: ClubStatus;
}
