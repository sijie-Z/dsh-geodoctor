/**
 * GeoDoctor 的统一错误类型。CLI 与 DSH 工具都靠稳定的 `code` 区分可预期的失败。
 */
export class GeodoctorError extends Error {
  /**
   * @param {string} code 稳定错误码，例如 CRS_REQUIRED / NO_POINT_COLUMNS
   * @param {string} message 面向用户的中文说明
   * @param {string | null} [hint] 下一步建议
   */
  constructor(code, message, hint = null) {
    super(message);
    this.name = 'GeodoctorError';
    this.code = code;
    this.hint = hint;
  }
}

/** 把任意异常转为一行可读文本（含错误码）。 */
export function describeError(error) {
  if (error instanceof GeodoctorError) {
    return `[${error.code}] ${error.message}${error.hint ? `\n提示：${error.hint}` : ''}`;
  }
  return error instanceof Error ? error.message : String(error);
}
