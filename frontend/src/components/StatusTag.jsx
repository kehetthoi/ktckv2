import { Tag } from 'antd';

const StatusTag = ({ active, activeText, inactiveText }) => (
    <Tag color={active ? 'success' : 'default'}>
        {active ? activeText : inactiveText}
    </Tag>
);

export default StatusTag;
