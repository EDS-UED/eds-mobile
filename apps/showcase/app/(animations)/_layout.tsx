import {
  ShowcaseSectionStack,
  ShowcaseSectionStackScreen,
} from '@/navigation/ShowcaseSectionStack';
import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';

export default function AnimationsLayout() {
  return (
    <ShowcaseSectionStack>
      <ShowcaseSectionStackScreen name="index" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="scenario/[scenarioId]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="scene/[slug]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="motion/[motionId]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="motion-demo" options={showcaseStackRouteOptions('Motion 演示')} />
      <ShowcaseSectionStackScreen name="glass-demo" options={showcaseStackRouteOptions('液态玻璃')} />
    </ShowcaseSectionStack>
  );
}