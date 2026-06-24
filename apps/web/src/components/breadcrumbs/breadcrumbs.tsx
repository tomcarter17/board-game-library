import {
  Breadcrumb as ChakraBreadcrumb,
  type BreadcrumbRootProps,
  Show,
  type SystemStyleObject,
} from "@chakra-ui/react";
import { Fragment, type ReactNode } from "react";

export interface Breadcrumb {
  title: ReactNode;
  url?: string;
}

interface BreadcrumbProps extends BreadcrumbRootProps {
  separator?: ReactNode;
  separatorGap?: SystemStyleObject["gap"];
  items: Breadcrumb[];
}

export default function Breadcrumbs({ separator, separatorGap, items }: BreadcrumbProps) {
  return (
    <ChakraBreadcrumb.Root>
      <ChakraBreadcrumb.List gap={separatorGap}>
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <Fragment key={index}>
              <ChakraBreadcrumb.Item>
                <ChakraBreadcrumb.Link href={item.url}>{item.title}</ChakraBreadcrumb.Link>
              </ChakraBreadcrumb.Item>
              <Show
                when={last}
                fallback={<ChakraBreadcrumb.Separator>{separator}</ChakraBreadcrumb.Separator>}
              >
                <ChakraBreadcrumb.Item>
                  <ChakraBreadcrumb.CurrentLink>{item.title}</ChakraBreadcrumb.CurrentLink>
                </ChakraBreadcrumb.Item>
              </Show>
            </Fragment>
          );
        })}
      </ChakraBreadcrumb.List>
    </ChakraBreadcrumb.Root>
  );
}
