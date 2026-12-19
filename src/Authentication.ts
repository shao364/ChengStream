import Xal from './xal';
import TokenStore from './xal/tokenstore';
import { debugFactory } from './utils/debug';

const log = debugFactory('Authentication.ts');

export default class Authentication {
  _xal: Xal;
  _tokenStore: TokenStore;
  _isAuthenticating: boolean = false;
  _authenticationCompleted: any;
  _authenticationFailed: any;

  constructor(authenticationCompleted: any, authenticationFailed?: any) {
    this._tokenStore = new TokenStore();
    this._xal = new Xal();
    this._authenticationCompleted = authenticationCompleted;
    this._authenticationFailed = authenticationFailed;
  }

  /**
   * 检查当前是否已经有有效 Token
   * 如果已过期但有 userToken -> 尝试静默刷新
   */
  checkAuthentication() {
    return new Promise<boolean>(async resolve => {
      this._tokenStore.load();
      log.info('[checkAuthentication] Starting token check...');
      log.info(
        '[checkAuthentication] hasValidAuthTokens:',
        this._tokenStore.hasValidAuthTokens(),
      );

      if (this._tokenStore.hasValidAuthTokens()) {
        log.info('[checkAuthentication] Tokens are valid.');
        this.startSilentFlow();
        return resolve(true);
      }

      if (this._tokenStore.getUserToken() !== undefined) {
        log.info(
          '[checkAuthentication] Tokens are expired but user token exists. Attempting refresh...',
        );
        this.startSilentFlow();
        return resolve(true);
      }

      log.info('[checkAuthentication] No tokens are present.');
      return resolve(false);
    });
  }

  /**
   * 静默刷新流程
   * 1. 如果距离上次刷新少于 1 小时，则直接获取 streaming/web token
   * 2. 否则先刷新 token 再获取
   */
  startSilentFlow() {
    if (this._isAuthenticating) {
      log.info('[startSilentFlow] Already running, skip.');
      return;
    }
    this._isAuthenticating = true;
    this.runSilentFlow();
  }

  async runSilentFlow() {
    let stage = 'refresh-token';
    try {
      const oneHour = 60 * 60 * 1000;
      const timeSinceUpdate =
        Date.now() - this._tokenStore.getTokenUpdateTime();
      // Fresh login only stores the user token; the sisu token is produced by
      // refreshTokens, so never skip that step when sisu is still missing.
      const needsSisu = !this._tokenStore.getSisuToken();

      if (timeSinceUpdate >= oneHour || needsSisu) {
        await this._xal.refreshTokens(this._tokenStore);
        log.info('[startSilentFlow] Tokens have been refreshed');
      } else {
        log.info('[startSilentFlow] Skipping refreshTokens');
      }

      stage = 'streaming-token';
      const streamingTokens = await this._xal.getStreamingToken(
        this._tokenStore,
      );

      stage = 'web-token';
      const webToken = await this._xal.getWebToken(this._tokenStore);

      stage = 'completed';
      this._authenticationCompleted(streamingTokens, webToken);
    } catch (error: any) {
      log.error('[startSilentFlow] error at stage ' + stage + ':', error);
      this._tokenStore.clear();
      this._authenticationFailed?.(
        '[' + stage + '] ' + (error?.message || String(error)),
      );
    } finally {
      this._isAuthenticating = false;
    }
  }

  /**
   * 开始交互式登录流程
   * @param redirect 数据（可能来自 App 或 WebView）
   * @param redirectUri 重定向 URI
   */
  startAuthflow(redirect: any, redirectUri: any) {
    log.info('[startAuthflow] with redirect:', redirect);

    this._xal
      .authenticateUser(this._tokenStore, redirect, redirectUri)
      .then(result => {
        log.info('[startAuthflow] authenticateUser result:', result);

        if (result) {
          // 用户成功授权 Microsoft 登录
          log.info(
            '[startAuthflow] User authenticated, starting silent flow...',
          );
          this.startSilentFlow();
        } else {
          log.warn(
            '[startAuthflow] authenticateUser returned false (no auth).',
          );
          // 可能用户取消登录等情况
          this._tokenStore.clear();
          this._authenticationFailed?.(
            'authenticateUser returned false (state mismatch or missing code)',
          );
        }
      })
      .catch(error => {
        // 明确捕获错误
        log.error('[startAuthflow] Authentication failed:', error);
        this._tokenStore.clear();
        this._authenticationFailed?.(
          'authenticateUser: ' + (error?.message || String(error)),
        );
      });
  }
}