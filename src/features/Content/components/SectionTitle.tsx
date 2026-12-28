// Component for styled section title

import {contentClasses} from "@shared/styles/ts/shared/ContentStyles.ts";
import type {FC, ReactElement} from "react";

interface SectionTitleProps {
    title: string;
}

export const SectionTitle: FC<SectionTitleProps> = ({title}: SectionTitleProps): ReactElement => (
    <h2 className={contentClasses.sectionTitle}>
        {title}
    </h2>
);
