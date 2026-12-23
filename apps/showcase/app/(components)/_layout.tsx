import {
  ShowcaseSectionStack,
  ShowcaseSectionStackScreen,
} from '@/navigation/ShowcaseSectionStack';
import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';
import { showcaseVerifyDemoScreenOptions } from '@/navigation/showcaseVerifyDemoStackOptions';

export default function ComponentsLayout() {
  return (
    <ShowcaseSectionStack>
      <ShowcaseSectionStackScreen name="index" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="detail/[slug]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen
        name="tab-bar-text-demo"
        options={showcaseStackRouteOptions('EgTabBarText 演示')}
      />
      <ShowcaseSectionStackScreen name="tab-bar-demo" options={showcaseStackRouteOptions('TabBar 演示')} />
      <ShowcaseSectionStackScreen
        name="scroll-edge-demo"
        options={showcaseStackRouteOptions('Scroll Edge 演示')}
      />
      <ShowcaseSectionStackScreen
        name="verify-demo"
        options={showcaseVerifyDemoScreenOptions() as never}
      />
      <ShowcaseSectionStackScreen
        name="keyboard-demo"
        options={showcaseStackRouteOptions('KeyBoard 演示')}
      />
    </ShowcaseSectionStack>
  );
}