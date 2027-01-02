export const prior = 2
export const pointsPerCheck = 25
export const supplierScore = (positive:number,negative:number,total:number) =>
  Math.round(50 + 50 * (positive - negative) / (total + prior))
export const callScore = (flags:string) => pointsPerCheck * [...flags].filter(v=>v==='1').length
export function scoringRule(mode:string|undefined,vi:boolean) {
  if(mode==='@pulse')return {
    title:vi?'Điểm cảm xúc':'Sentiment score',
    formula:'round(50 + 50 × (P − N) / (T + '+prior+'))',
    detail:vi?'P là số bài tích cực, N là số bài tiêu cực. T gồm tất cả bài không trùng, kể cả trung lập. Hai bài trung lập giả định giúp ổn định điểm khi có ít dữ liệu.'
      :'P = positive, N = negative, T = all unique posts, including neutral posts. Two neutral observations pull small samples toward 50.',
    example:(vi?'3 tích cực, 1 tiêu cực, 1 trung lập':'3 positive, 1 negative, 1 neutral')+' → '+supplierScore(3,1,5)+'/100',
  }
  if(mode==='@call-rank'||mode==='@rubric')return {
    title:vi?'Điểm xử lý cuộc gọi':'Call handling score',
    formula:pointsPerCheck+(vi?' × số tiêu chí đạt':' × checks passed'),
    detail:vi?'Kiểm tra bốn dấu hiệu trong lời thoại gồm ghi nhận, nhận trách nhiệm, thời hạn và xác nhận. Cảm xúc không ảnh hưởng điểm.'
      :'Check the transcript for acknowledgement, ownership, a deadline and confirmation. Tone does not change the score.',
    example:(vi?'Đạt 3 trong 4 tiêu chí':'3 of 4 checks passed')+' → '+callScore('1110')+'/100',
  }
}
