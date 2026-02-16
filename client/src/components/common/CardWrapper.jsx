import { Card, CardContent, CardHeader, CardActions, Box } from '@mui/material';

export default function CardWrapper({ title, children, action, footer, ...props }) {
    return (
        <Card {...props}>
            {title && (
                <CardHeader
                    title={title}
                    action={action}
                    titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
                />
            )}
            <CardContent sx={{ flexGrow: 1 }}>
                {children}
            </CardContent>
            {footer && (
                <CardActions sx={{ px: 2, pb: 2 }}>
                    {footer}
                </CardActions>
            )}
        </Card>
    );
}
