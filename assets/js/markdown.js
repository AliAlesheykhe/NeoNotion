// assets/js/markdown.js

export function parseMarkdown(text) {
    // 1. Clean up HTML tags added by the contenteditable editor
    // Convert <div> and <br> to standard newline characters so the regex ^ and $ work
    text = text
        .replace(/<div><br><\/div>/gi, '\n') // Handle empty lines
        .replace(/<div>/gi, '\n')            // Handle start of new line
        .replace(/<\/div>/gi, '')            // Handle end of line
        .replace(/<br\s*\/?>/gi, '\n');      // Handle shift+enter line breaks

    return text
        // Code blocks
        .replace(/```([\s\S]*?)```/gim, '<pre dir="ltr" style="text-align: left;"><code>$1</code></pre>')
        
        // Headings - Changed \s+ to \s* to allow "##hello" (no space) or "## hello"
        .replace(/^######\s*(.*?)\s*$/gim, '<h6>$1</h6>')
        .replace(/^#####\s*(.*?)\s*$/gim, '<h5>$1</h5>')
        .replace(/^####\s*(.*?)\s*$/gim, '<h4>$1</h4>')
        .replace(/^###\s*(.*?)\s*$/gim, '<h3>$1</h3>')
        .replace(/^##\s*(.*?)\s*$/gim, '<h2>$1</h2>')
        .replace(/^#\s*(.*?)\s*$/gim, '<h1>$1</h1>')
        
        // Bold
        .replace(/\*\*(.*?)\*\*/gim, '<b>$1</b>')
        .replace(/__(.*?)__/gim, '<b>$1</b>')
        
        // Italic
        .replace(/\*(.*?)\*/gim, '<i>$1</i>')
        .replace(/_(.*?)_/gim, '<i>$1</i>')
        
        // Inline Code
        .replace(/`(.*?)`/gim, '<code dir="ltr">$1</code>')
        
        // Links
        .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank">$1</a>')
        
        // Unordered Lists
        .replace(/^\s*[-*]\s+(.*?)\s*$/gim, '<ul><li>$1</li></ul>')
        .replace(/<\/ul>\s*<ul>/gim, '') 
        
        // Ordered Lists
        .replace(/^\s*\d+\.\s+(.*?)\s*$/gim, '<ol><li>$1</li></ol>')
        .replace(/<\/ol>\s*<ol>/gim, '')
        .replace(/\n/g, '<br>');
}
