// Reusable horizontal movie grid in sections

import {contentClasses} from "@shared/styles/ts/shared/ContentStyles.ts";
import type {FC, ReactElement, ReactNode} from "react";

interface MovieGridProps {
    children: ReactNode;
}

export const MovieGrid: FC<MovieGridProps> = ({children}: MovieGridProps): ReactElement => (
    <div className={contentClasses.row}>
        {children}
    </div>
);
