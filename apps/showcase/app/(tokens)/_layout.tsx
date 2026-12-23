import {
  ShowcaseSectionStack,
  ShowcaseSectionStackScreen,
} from '@/navigation/ShowcaseSectionStack';
import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';

export default function TokensLayout() {
  return (
    <ShowcaseSectionStack>
      <ShowcaseSectionStackScreen name="index" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="category/[categoryId]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="[category]/[tokenName]" options={showcaseStackRouteOptions('')} />
      <ShowcaseSectionStackScreen name="glass-demo" options={showcaseStackRouteOptions('')} />
    </ShowcaseSectionStack>
  );
}