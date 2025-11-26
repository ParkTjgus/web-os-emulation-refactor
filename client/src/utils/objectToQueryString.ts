// 쿼리 파라미터 객체를 URL 쿼리 문자열로 변환하는 헬퍼 함수
export const objectToQueryString = (params: Record<string, unknown>): string => {
  if (Object.keys(params).length === 0) {
    return '';
  }

  const queryString = Object.keys(params)
    .map((key) => {
      // 값 인코딩 및 null, undefined 값은 제외 (선택적으로)
      const value = params[key];

      if (value === null || value === undefined) {
        return '';
      }

      // 객체/배열인 경우 JSON.stringify 후 인코딩, 그 외은 String()으로 변환 후 인코딩
      const encodedValue =
        typeof value === 'object' ? encodeURIComponent(JSON.stringify(value)) : encodeURIComponent(String(value));

      return `${encodeURIComponent(key)}=${encodedValue}`;
    })
    .filter((item) => item !== '') // 빈 문자열 필터링
    .join('&');

  return queryString ? `?${queryString}` : '';
};
