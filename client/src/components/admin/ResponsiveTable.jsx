import React from 'react';

/**
 * A highly responsive table component for the CURATOR Admin Panel.
 * Automatically switches between a professional desktop table and a 
 * stacked card-based layout on mobile devices.
 */
const ResponsiveTable = ({ 
    headers, 
    data, 
    renderRow, 
    renderCard, 
    isLoading, 
    loadingMessage = "Loading data...",
    emptyMessage = "No items found.",
    emptyIcon = "inbox",
    onRowClick,
    className = ""
}) => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 bg-background border border-outline-variant/10">
                <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50 text-primary">analytics</span>
                <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">{loadingMessage}</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 bg-background border border-outline-variant/10">
                <span className="material-symbols-outlined text-4xl mb-4 text-outline/30">{emptyIcon}</span>
                <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className={`w-full ${className}`}>
            {/* Desktop View: Professional Table */}
            <div className="hidden desktop:block overflow-hidden bg-background border border-outline-variant/20 shadow-sm">
                <table className="w-full text-left font-body text-sm table-fixed">
                    <thead className="bg-surface-container-low border-b border-outline-variant/20 font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                        <tr className="align-middle">
                            {headers.map((header, idx) => (
                                <th 
                                    key={idx} 
                                    className={`px-6 py-4 font-normal ${header.width || ''}`}
                                >
                                    <div className={`flex items-center gap-2 ${header.width?.includes('right') ? 'justify-end' : ''}`}>
                                        {header.label}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10 text-on-surface">
                        {data.map((item, idx) => (
                            <React.Fragment key={idx}>
                                {renderRow(item, idx)}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile/Tablet View: Stacked or Grid Card Layout */}
            <div className="desktop:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.map((item, idx) => (
                    <div 
                        key={idx} 
                        onClick={() => onRowClick && onRowClick(item)}
                        className="bg-background border border-outline-variant/20 p-5 shadow-sm active:scale-[0.98] transition-transform h-full"
                    >
                        {renderCard(item, idx)}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ResponsiveTable;
