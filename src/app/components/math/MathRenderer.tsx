'use client';

import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathRendererProps {
    formula: string;        // LaTeX-код формулы, например "\\sqrt{3}" или "\\frac{1}{2}"
    displayMode?: boolean;   // true для выключных формул (на отдельной строке), false для внутритекстовых
}

const MathRenderer: React.FC<MathRendererProps> = ({ formula, displayMode = false }) => {
    const containerRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (containerRef.current) {
            katex.render(formula, containerRef.current, {
                displayMode,
                throwOnError: false,
                output: 'html',
            });
        }
    }, [formula, displayMode]);

    return <span ref={containerRef} />;
};

export default MathRenderer;