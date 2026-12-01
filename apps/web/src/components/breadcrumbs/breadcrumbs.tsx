import {
  Breadcrumb as ChakraBreadcrumb,
  type BreadcrumbRootProps,
  type SystemStyleObject,
} from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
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

export default function Breadcrumbs({ separator, separatorGap, items, ...props }: BreadcrumbProps) {
  return (
    <ChakraBreadcrumb.Root size="sm" {...props}>
      <ChakraBreadcrumb.List gap={separatorGap}>
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <Fragment key={index}>
              <ChakraBreadcrumb.Item>
                {last || !item.url ? (
                  <ChakraBreadcrumb.CurrentLink color="fg.muted">
                    {item.title}
                  </ChakraBreadcrumb.CurrentLink>
                ) : (
                  <ChakraBreadcrumb.Link asChild color="fg.subtle" _hover={{ color: "brand.fg" }}>
                    <Link to={item.url}>{item.title}</Link>
                  </ChakraBreadcrumb.Link>
                )}
              </ChakraBreadcrumb.Item>
              {!last && <ChakraBreadcrumb.Separator>{separator}</ChakraBreadcrumb.Separator>}
            </Fragment>
          );
        })}
      </ChakraBreadcrumb.List>
    </ChakraBreadcrumb.Root>
  );
}
