<script lang="ts">
import { AJunctionAssignments, PERMISSION_POLICY_JUNCTION } from '@authup/client-web-components';
import type { Permission } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<Permission>,
            required: true,
        },
    },
    setup() {
        return { definition: PERMISSION_POLICY_JUNCTION };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
    />
</template>
