import {
  ShowcaseSectionStack,
  ShowcaseSectionStackScreen,
} from '@/navigation/ShowcaseSectionStack';
import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';

export default function BasicsLayout() {
  return (
    <ShowcaseSectionStack>
      <ShowcaseSectionStackScreen name="index" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="gestures" options={showcaseStackRouteOptions('手势')} />
      <ShowcaseSectionStackScreen name="scroll-edge" options={showcaseStackRouteOptions('遮罩')} />
    </ShowcaseSectionStack>
  );
}