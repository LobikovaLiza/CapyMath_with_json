// utils/renderCondition.ts
import { renderToString } from 'katex';

export const renderCondition = (cond: string) => {
    const rendered = cond.replace(/<MathRenderer\s+formula='([^']+)'\s*\/?>/g, (_, formula) => {
        try {
            return renderToString(formula, { throwOnError: false });
        } catch {
            return formula;
        }
    });
    return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: rendered }} />;
};