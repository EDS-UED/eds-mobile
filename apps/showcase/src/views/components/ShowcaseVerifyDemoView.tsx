import {
  EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK,
  EgVerifyPage,
  getEgVerifyTypePreset,
  type EgVerifyState,
  type ThemeMode,
} from '@eds/mobile-components';
import { VERIFY_RING_VERIFYING_DWELL_MS } from '@eds/mobile-animations';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { parseVerifyDemoParams } from '@/data/components/verifyDemoParams';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';

/** Showcase 演示用口令 · 六位 `111111` 成功，其余失败。 */
const SHOWCASE_VERIFY_DEMO_SECRET = '111111';

/** EgVerify 全屏演示 — 与业务相同 `EgVerifyPage` 入口。 */
export function ShowcaseVerifyDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const demo = parseVerifyDemoParams(params);
  const mode = demo.mode as ThemeMode;
  const preset = getEgVerifyTypePreset(demo.type);
  const navigation = useNavigation();
  const dismiss = useCallback(() => navigation.goBack(), [navigation]);

  const [verifyState, setVerifyState] = useState<EgVerifyState>(demo.state);
  const [value, setValue] = useState('');
  const [failureCount, setFailureCount] = useState(0);
  const dwellTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (dwellTimer.current != null) {
        clearTimeout(dwellTimer.current);
      }
    },
    [],
  );

  const handleConfirm = useCallback((text: string) => {
    if (dwellTimer.current != null) {
      clearTimeout(dwellTimer.current);
    }
    setVerifyState('verifying');
    const ok = text === SHOWCASE_VERIFY_DEMO_SECRET;
    dwellTimer.current = setTimeout(() => {
      if (ok) {
        setFailureCount(0);
        setVerifyState('success');
      } else {
        setFailureCount((prev) => {
          const nextFailures = prev + 1;
          if (nextFailures >= EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK) {
            setVerifyState('locked');
          } else {
            setVerifyState('error');
          }
          return nextFailures;
        });
      }
      dwellTimer.current = null;
    }, VERIFY_RING_VERIFYING_DWELL_MS);
  }, []);

  return (
    <ShowcaseStackScreen>
      <EgVerifyPage
        key={demo.type}
        mode={mode}
        onDismiss={dismiss}
        type={demo.type}
        state={verifyState}
        failureCount={failureCount}
        value={value}
        onChangeText={setValue}
        onConfirm={handleConfirm}
        verification={demo.verification}
        countdownSeconds={demo.countdownSeconds}
        title={preset.title}
      />
    </ShowcaseStackScreen>
  );
}