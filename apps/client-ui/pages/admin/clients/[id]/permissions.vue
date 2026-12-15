<script lang="ts">
import { AJunctionAssignments, CLIENT_PERMISSION_JUNCTION } from '@authup/client-web-components';
import type { Client } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<Client>,
            required: true,
        },
    },
    setup() {
        return { definition: CLIENT_PERMISSION_JUNCTION };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
        check-subject="client"
    />
</template>
